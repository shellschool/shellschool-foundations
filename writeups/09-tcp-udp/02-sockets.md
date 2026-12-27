# Sockets: who talks to whom

Hundreds of people use port 443 of one server, and nobody gets the page of another. Open real connections and see which four numbers keep them apart.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/09-tcp-udp/02-sockets) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## One chat, one port

### 1. Open the chat: `nc web01 7000` in your terminal. Leave it open

`nc` opens a TCP connection and then does nothing but wait: what you type goes out, what comes in is shown. The connection lives as long as you do not stop it. That is what you need to look at it in peace.

```
nc web01 7000
```

### 2. Go to the window `web01` and look at its connections: `ss -tn`. Which port does **web01** use for your chat?

Your terminal is busy with the chat. So go to the server and look from the other side. `ss -t` shows TCP, `-n` shows numbers instead of names. "Local" is always the computer on which you type.

- Open the window web01 on the desktop, and type the command there.
- `ss -tn`. Take the line with ESTAB, and the number behind "Local Address".

**Answer:** `7000`

### 3. And which IP address stands under **Peer Address** there?

"Peer" is the other end of the line. The server knows exactly to whom it is talking, and it could write that into its log.

- The same line, the last column.
- The part before the last colon is the address.

**Answer:** `10.20.4.21`

## And now two

### 4. Paige comes, too: open the same chat in the window `pc2`

Paige wants to chat, too. There is no other door for her: she takes port 7000 like you. Will the server be confused?

```
[pc2] nc web01 7000
```

### 5. Look again on `web01`. How many connections does the one port 7000 have now?

Now compare the lines. Local side equal, protocol equal. The difference is on the right. That one difference is enough for the server to keep you apart.

- `ss -tn` in the window web01, once more.
- Count the lines that begin with ESTAB and have 7000 under Local Address.

**Answer:** `2`

## Sockets that wait

### 6. `web01` also has sockets that wait: `ss -tln`. What stands in the column of the other side?

The server also has sockets without anybody at the other end. They are the open doors. Each new visitor gets a socket of his own, and the door stays open for the next one.

- The option `-l` shows only listening sockets.
- `ss -tln` in the window web01, and look at the last column.

**Answer:** `0.0.0.0:*`

### 7. Which program on `web01` runs the chat?

A port number is only a habit, but the operating system knows the truth: it can say which program owns the socket. For programs of other users you need root.

- The option is `-p`, for process.
- `sudo ss -tlnp` in the window web01. Look for the line with port 7000.

**Answer:** `chatd`

### 8. The older command for the same is `netstat`. How does it write the state that `ss` calls ESTAB?

You will meet netstat on older servers, on macOS and on Windows. The options are nearly the same, the words a little longer.

- `netstat -tn` in the window web01.
- The state is in the last column.

**Answer:** `ESTABLISHED`

### 9. Look at the UDP sockets of `web01`. They have no connection. Which state does `ss` show?

UDP sends without making a connection first. So a UDP socket has no life with many states. The time service of web01 is an example.

- `-u` for UDP, `-l` for sockets that wait, `-n` for numbers.
- `ss -uln` in the window web01

**Answer:** `UNCONN`

## Your own side

### 10. End both chats with Ctrl+C

End the two conversations. nc closes the connection properly, and both sides know it. What happens during such a goodbye has a lab of its own.

- `ss -tn` on web01 must not show any line with 7000 and ESTAB any more.

### 11. You can choose the port on your side. Open the chat from port **40100**, and see how the server greets you

Normally the system chooses a free port for you. nc can ask for a certain one. This is useful when a firewall lets through only certain source ports, and it shows that the greeting tells the truth.

```
nc -p 40100 web01 7000
```

### 12. `www.example` has a mirror on port 7000. It says as whom it sees you. Which **IP address** is that?

Now ask somebody outside. Between you and www.example sits the router with NAT. Compare what the mirror says with your own address, `ip a`.

- Connect to port 7000 of www.example, as you did with web01.
- `nc www.example 7000`, and read the greeting.

**Answer:** `203.0.113.2`
