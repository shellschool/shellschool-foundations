# The first recording with tcpdump

tcpdump is on almost every Linux server, and it needs no window. Start and stop it, read its lines word by word, and look into a packet down to the last byte.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/12-packet-analysis/02-first-capture) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Start and stop

### 1. Which network cards does this computer have? Ask with `tcpdump -D`

A computer can have many network cards, real ones and virtual ones. On a wrong card you wait for ever. So the first question is always: which ones are there?

```
tcpdump -D
```

### 2. Try `tcpdump -i eth0 -c 5`. It is refused. Do it with administrator rights, so that you get **5 packets**

Whoever can listen to a network card can read the passwords of others. So Linux allows it only to the administrator. Reading a finished file is no problem.

```
sudo tcpdump -i eth0 -c 5
```

### 3. The names in the output cost time and can mislead. Record 5 packets again, but with **numbers only**

In the last output, port 80 was called http, and an address had a name. Nobody promised that this is true. With numbers you see what really stands in the packet.

```
sudo tcpdump -i eth0 -n -c 5
```

### 4. Now without a number of packets. Watch for some seconds, then stop the program with **Ctrl+C**

In daily work you do not know how many packets will come. You start, do something, watch, and stop. The three numbers at the end tell you if anything was missed.

- At the end it must say: 0 packets dropped by kernel.

### 5. Record 5 packets on **all** interfaces at once. The output names the card in every line

On a server with several cards you often do not know which way a packet takes. `any` listens everywhere, also on lo, and names the card and the direction in every line.

```
sudo tcpdump -i any -n -c 5
```

## Reading lines

### 6. Read a recording: `tcpdump -n -r /srv/captures/morning.pcap -c 8`. Which name does the first packet ask for?

Now a recording that somebody else made. You get the same output from it as from a card, as often as you like, and without sudo.

- Type the command from the task, and look at the first line.
- In a DNS question, the name stands behind `A?`.

**Answer:** `web01.harbourline.lab`

### 7. In the third packet, Owen's computer opens a connection to the web server. Which port does **his** side use?

Address and port stand together, separated by a dot. The first four numbers are the address, the fifth is the port. Many people read this wrong at first.

- Line 3 has `Flags [S]`, the beginning of a TCP connection.
- In front of the arrow stands `10.20.4.46.` and one more number.

**Answer:** `49469`

### 8. How many packets are in the whole recording? Let tcpdump count, do not print them

Before you read, ask how much it is. With 135 packets you can read everything. With 13 million you need filters and statistics.

- There is an option that only counts. It is a word with two dashes.
- `tcpdump -r /srv/captures/morning.pcap --count`

**Answer:** `135`

### 9. The normal output shows only the time of day. With which option does tcpdump print the **date**, too?

At nine in the morning of which day? A report needs the date. tcpdump has five ways to print the time, and they all have the same letter, repeated.

- The table under Time in the lesson lists them.
- Try `-tt`, `-ttt` and `-tttt`, and compare.

**Answer:** `-tttt`

## Deeper

### 10. Show the Ethernet header, too. Which MAC address does web01 (10.20.4.20) have?

The Ethernet header is left out normally. You need it when two devices claim the same IP address, or when you want to know the maker of a card.

- The option is `-e`.
- In line 4, web01 answers. The sender stands in front of the arrow.

**Answer:** `00:26:b9:4d:8f:14`

### 11. With `-v` you see more of the IP header. Windows sends with a TTL of 128, Linux and most other systems with 64. Which TTL do the packets of Owen's computer (10.20.4.46) have?

The TTL protects the network from packets that run in circles. It also tells you something about the sender, because every system starts with its own favourite number.

- Add `-v`, and look at the first packet. It comes from 10.20.4.46.
- In the round brackets stands `ttl` and a number.

**Answer:** `128`

### 12. Now look into the content. The start page of the intranet says when it is high water. What is the **second** time on it?

Now you read what was meant for somebody else. The page is harmless. But a password would lie here in exactly the same way.

- The option for text is `-A`. The page comes in packet 7.
- `tcpdump -n -A -r /srv/captures/morning.pcap -c 7`, and read the last lines.

**Answer:** `18:37`

### 13. Show packet 1 with `-X`, in hexadecimal and as text. The IP header begins with `45`. Which two digits stand at place 0x0009? They are the protocol, UDP

Under all the friendly text there are only bytes. If you can find one field by its place, you can find all of them. The next lab builds filters in this way.

- `tcpdump -n -X -r /srv/captures/morning.pcap -c 1`. Look at the row 0x0000.
- Two digits are one byte: 45 is place 0, 00 is place 1, and so on. Place 8 and 9 stand together in the fifth group.

**Answer:** `11`
