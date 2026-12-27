# Goodbye: how connections end

A proper goodbye takes up to four segments, a rude one takes a single one. Learn the states that ss shows, and repair a program that never says goodbye at all.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/09-tcp-udp/06-closing) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## A polite end

### 1. Record on `eth0`, load `http://web01/` with curl, and click the first segment with **FIN**

curl gets its page and has nothing more to ask. So it says goodbye properly, with FIN. That is the grey line near the end of the recording.

```
curl http://web01/
```

### 2. Which address sent the first FIN?

Who says goodbye first is decided by the program, not by TCP. The side that begins gets a duty: it must remember the connection for a while. You will see that in a minute.

- Look at the column Source of the first [FIN, ACK].
- It is one of the two computers of the conversation.

**Answer:** `10.20.4.21`

### 3. From this first FIN to the very last segment: how many segments did the goodbye take?

In the textbook, a goodbye has four segments: FIN, ACK, FIN, ACK. A server that has nothing more to send can save one, and put its ACK and its FIN into one segment.

- Begin to count at the first [FIN, ACK], and count to the last line of the connection.
- [FIN, ACK], [FIN, ACK], [ACK]

**Answer:** `3`

## What stays behind

### 4. The connection is over, but your computer still remembers it. Which state does `ss -tan` show?

Both programs have gone, and still there is a line in the list. The system keeps the memory of the connection on the side that closed first.

- `ss -tan` shows all TCP sockets, also those that are ending.
- If the list is empty, more than a minute has passed. Load the page again.

**Answer:** `TIME-WAIT`

### 5. `ss -tano` also shows the timer. How many seconds does Linux keep a connection in this state, from the beginning?

How long is that memory kept? The option `-o` shows the timer that runs down.

- Load the page, and directly afterwards `ss -tano`.
- `timer:(timewait,59sec,0)` or `1min`. It counts down from there.

**Answer:** `60`

## A rude end

### 6. Open the chat `nc web01 7000` in your terminal. Then cut it from the outside: on `web01`, kill the connection with `sudo ss -K dst 10.20.4.21`

Sometimes a connection must end now: a stolen session, a program that hangs. The administrator of the server can cut it, without asking the program. In real life, warn the people before.

```
nc web01 7000
[web01] sudo ss -K dst 10.20.4.21
```

### 7. Look at how this one ended in the Packet Viewer, and click the last segment of the chat. Which flag did `web01` send, next to ACK?

Look at the difference in the recording. No FIN, no answer, no waiting. One segment, and it is over.

- The last line of the connection with port 7000 has another colour.
- In the square brackets stand two flags. One is ACK.

**Answer:** `RST`

## The service of Jason

### 8. Now to Jason. On `app01`, many connections of port 9000 hang in the same state. Which one?

Now to the real problem. The service has clients all day long. They come, take a manifest, and go. Look at what they leave behind.

- Open the window app01, and list all TCP connections there.
- `ss -tan`

**Answer:** `CLOSE-WAIT`

### 9. Which program holds them?

In CLOSE-WAIT, the clients have already said goodbye. The system waits for the program on this side to close, too. So the name of the program is the name of the guilty one.

- `-p` shows the program, with root rights. `state close-wait` shows only these lines.
- `sudo ss -tanp state close-wait`. The password is `shellschool`.

**Answer:** `manifestd`

### 10. And how do the newest of the same connections look from the other end, on `pc2`?

A connection has two ends, and both have a state. The client has sent its FIN and got the ACK. Now it waits for the FIN of the server, which never comes.

- Go to the window pc2, the computer of Jason.
- `ss -tan dst app01` shows only the connections to this server.

**Answer:** `FIN-WAIT-2`

### 11. Read `/etc/manifestd.conf` on `app01`. Which setting must become `yes`?

Normally this is a mistake in the program, and the developers must repair it. Here somebody has only turned a switch, and has forgotten it. The comment in the file tells the story.

- `cat /etc/manifestd.conf` in the window app01
- Look for the setting that is about hanging up.

**Answer:** `close_after_send`

### 12. Repair it: change the setting, and restart the service `manifestd`

A program reads its settings when it starts. So change the file, and restart the service. The restart also closes all the old connections. After that, watch if new ones pile up.

```
[app01] sudo sed -i 's/close_after_send = no/close_after_send = yes/' /etc/manifestd.conf
[app01] sudo systemctl restart manifestd
```
