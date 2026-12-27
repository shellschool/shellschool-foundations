# QUIC: why UDP is back

The new booking server stands on another continent, and every round trip hurts. Try the transport that every large browser speaks today, read its packets, and open the firewall for it.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/09-tcp-udp/13-quic) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Far away

### 1. Load `https://booking.harbourline.lab/` with `curl`, and let it print `time_connect` and `time_appconnect`. After how many round trips of 100 ms could curl send its request?

Bandwidth can be bought, distance cannot. First measure how it is today, over TCP. Without numbers, you could not tell Paige later if anything is better.

- The lesson has the whole command, with `-w` and the names of the times.
- `curl -s -o /dev/null -w '%{time_connect} %{time_appconnect}\n' https://booking.harbourline.lab/`

**Answer:** `2`

### 2. Now the same page over QUIC, and over nothing else: `--http3-only`. Be patient. Which error does curl report?

Normally curl and browsers go back to TCP silently when QUIC does not work. For a test you do not want that.

- `curl --http3-only https://booking.harbourline.lab/`
- Wait 12 seconds. No answer at all came back.

**Answer:** `Connection timed out`

## The other half of port 443

### 3. Is the server ready for it? Look on `web01` who listens on UDP. Which program waits on port 443?

Silence can mean two things: the packets get lost, or somebody throws them away. First check that a program is there to answer.

- In the window web01, `ss` with the options for UDP, listening, numbers and programs.
- `sudo ss -ulnp`. The password is `shellschool`.

**Answer:** `nginx`

### 4. The program is ready, the firewall of `web01` is not. Read its rules, and let QUIC in

Port 443 for TCP and port 443 for UDP are two different doors. Somebody has opened only one.

```
[web01] sudo ufw status
[web01] sudo ufw allow 443/udp
```

### 5. Load the page with `--http3-only` and the two times again. After how many round trips is curl ready now?

The same measurement as at the beginning, over the new door.

- Take the command from the first task, and add `--http3-only`.
- `curl -s -o /dev/null --http3-only -w '%{time_connect} %{time_appconnect}\n' https://booking.harbourline.lab/`

**Answer:** `1`

## What the others see

### 6. Record such a request in the Packet Viewer. How many bytes of UDP payload has the very first QUIC packet?

Now look at it from outside, as the owner of a network on the way would.

- Open the Packet Viewer, start a capture on `eth0`, and load the page with `--http3-only` again.
- Click the first packet with `QUIC` in the column Protocol, and open the part `User Datagram Protocol`.

**Answer:** `1200`

### 7. What can somebody on the way read? In this first packet stands a name in clear text. Which one?

Everything is encrypted, people say. Nearly everything. The first packet is a letter whose key is glued to the envelope.

- Look at the column Info of the first QUIC packet, at the end.
- Or open `QUIC IETF`, `CRYPTO`, and the Client Hello. There is a line `Server Name`.

**Answer:** `booking.harbourline.lab`

### 8. And the page itself? What does the viewer call the packets that carry it?

A moment later, the readable part is over. After the greeting, only the two ends know what is said.

- Look at the packets with short headers, after the handshake.
- The Info column begins with the same two words in all of them.

**Answer:** `Protected Payload`

## The cafe

### 9. Open `walk.pcap`, recorded on web01. Owen sat in a cafe when its internet line failed, and the router there changed to the backup line. From which address did his phone arrive **after** that?

Owen worked in a cafe near the harbour. In the middle of his work, the line there failed. The page went on, and he had not even noticed. The recording from web01 shows why.

- Open `walk.pcap` in the Packet Viewer. It lies in your home folder.
- Filter: `quic`. Watch the column Source. In the middle, the address of the phone changes.

**Answer:** `198.51.100.140`

### 10. The address changed, the page went on. By which number did the server recognise him? Write the `Destination Connection ID` in the packets of the phone

For the server it is a complete stranger: a new address, a new port. But the stranger knows a number.

- Click a packet that comes **from** the phone, once before the change and once after it.
- Open `QUIC IETF`. The line `Destination Connection ID` is the same in both.

**Answer:** `93aa03cbaf968327`

### 11. Owen had an SSH session open as well, over TCP. What does web01 send to the **old** address, again and again?

Not everything survived. In the same minute, his SSH window froze.

- Filter: `tcp`. Go to the end of the list.
- The server has something to say to Owen, and nobody confirms it. So it sends it again.

**Answer:** `Retransmission`

## At the customer's

### 12. Mary visits a customer whose firewall blocks UDP 443. On `mary1`, load the page with `--http3`. In which version of HTTP does it arrive all the same?

Mary does not know what a firewall is, and she does not have to. The page must open for her as well.

- Work in the window mary1. This time with `--http3`, without `only`.
- `curl -s -o /dev/null --http3 -w '%{http_version}\n' https://booking.harbourline.lab/`

**Answer:** `2`
