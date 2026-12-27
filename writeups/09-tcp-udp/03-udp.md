# UDP, send and forget

No greeting, no receipt, no goodbye. See how little UDP does, why that is a strength, what happens to lost datagrams, and how old UDP services become a weapon.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/09-tcp-udp/03-udp) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## A postcard under the magnifying glass

### 1. Record on `eth0` in the Packet Viewer, send one line to `radio1` with `echo "pier 4" | nc -u -w 1 radio1 5000`, and open the datagram that went out

With `-u`, nc puts your line into one datagram and sends it. No greeting before, no goodbye after. Record it, and click on the packet that leaves your computer.

```
echo "pier 4" | nc -u -w 1 radio1 5000
```

### 2. Open the line User Datagram Protocol. Which value has the field **Length**?

The whole header has only four fields. Two are the ports. The third one tells the receiver where the datagram ends.

- Open the line "User Datagram Protocol" in the lower part with the small arrow.
- The third line is called Length. Take the datagram that goes **to** port 5000.

**Answer:** `15`

### 3. Your line `pier 4` has 7 bytes, with the line end. How many bytes has the UDP header?

The length counts everything that belongs to UDP: header and data. If you know the data, the rest is the header. It is the smallest header on this layer.

- 15 bytes in total, and 7 of them are your text.
- Four fields with 2 bytes each.

**Answer:** `8`

### 4. Send the same line with **TCP**, then compare: Statistics > Conversations, the tabs TCP and UDP

The same seven bytes, now with TCP. Look how many packets it takes. The window Conversations sorts the recording by partners, and counts.

```
echo "pier 4" | nc -N radio1 5000
```

## Is anybody there?

### 5. Test the UDP ports 5000 to 5003 of `radio1`: `nc -zvu radio1 5000-5003`. How many does nc report as succeeded?

Test four ports at once. nc sends something to each, and waits a moment for an error.

- `-z` tests only, `-v` tells you the result, `-u` is UDP. A range is written with a minus.
- `nc -zvu radio1 5000-5003`

**Answer:** `2`

### 6. nc cannot know better. Look on `radio1` itself: which of the two ports has **no** program behind it?

"Succeeded" only means: no error came back. An open port is silent if the program does not like your question. A firewall that drops everything is silent, too. The computer itself knows more.

- `ss` shows the sockets. `-u` for UDP, `-l` for those that wait.
- `ss -uln` in the window radio1. Compare with the two ports that nc has found.

**Answer:** `5002`

## The lost positions

### 7. Now the buoy. How many datagrams are in `/srv/captures/buoy-sent.pcap`, the recording at the buoy?

ops has recorded the same minute at two places. Begin at the source. Each datagram is one line of tcpdump.

- `tcpdump -r` reads a recording. The word `udp` at the end leaves out everything else.
- `tcpdump -n -r /srv/captures/buoy-sent.pcap udp`, and count, or let `wc -l` count.

**Answer:** `20`

### 8. And how many of them have arrived, in `buoy-got.pcap`?

The same minute, at the other end. Between the two lies the old radio link.

- The same command with the other file.
- `tcpdump -n -r /srv/captures/buoy-got.pcap udp 2>/dev/null | wc -l`

**Answer:** `16`

### 9. The positions are numbered: `pos 1`, `pos 2`... Which number is the first that is missing on the side of `radio1`?

UDP does not notice a gap, because it does not count. But the program of the buoy writes a number into every message. So the receiver can see what is missing.

- `tcpdump -A` shows the content as text.
- `tcpdump -A -r /srv/captures/buoy-got.pcap udp`, and read the numbers behind `pos`.

**Answer:** `13`

### 10. How many of the lost ones did the buoy send a second time?

TCP would have noticed the gap and sent the data again. What did the buoy do? Look at its side once more: is any number there twice?

- In `buoy-sent.pcap` every number from 1 to 20 is there.
- Each of them exactly once.

**Answer:** `0`

## The loudspeaker

### 11. `old1` has an ancient UDP service on port 19. Send it **one** character. How many bytes come back?

Port 19 is chargen, the character generator. Once it was used to test printers and lines. Whoever sends it anything gets a pile of letters. Imagine that the question has a false sender.

- `echo -n x` sends exactly one character, without a line end. `wc -c` counts bytes.
- `echo -n x | nc -u -w 1 old1 19 | wc -c`

**Answer:** `444`

### 12. Nobody needs this service. Switch it off on `old1` for good: its unit is called `chargen`

Nobody has printed over this for years, but everybody can misuse it. Do not hide it behind a rule: switch it off. `disable` keeps it from starting with the computer, and `--now` also stops it at once.

```
[old1] sudo systemctl disable --now chargen
```
