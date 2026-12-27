# Sockets: who talks to whom

## What you'll learn
- What a socket is, and which five parts identify a connection
- Why one port on a server can serve thousands of people
- The difference between a socket that waits and one that is connected
- To read `ss` and its older relative `netstat`
- What NAT does to your side of the connection

## Two ends of a line
A **socket** is one end of a conversation between programs. It is an IP address together with a port, for example `10.20.4.20:443`. A TCP connection has two of them, one at each end. Together they are called the **socket pair**:

```
10.20.4.21:51344  <------------->  10.20.4.20:443
client, dynamic port               server, well-known port
```

An operating system recognises a connection by five parts. People call them the **five-tuple**:

| Part | Example |
|---|---|
| Protocol | TCP |
| Address of one side | 10.20.4.21 |
| Port of one side | 51344 |
| Address of the other side | 10.20.4.20 |
| Port of the other side | 443 |

If only one of the five is different, it is another connection. That is the answer to the question of Martin: Paige has another IP address than he has. And if he opens the chat twice on the same computer, the two have different ports on his side.

Firewalls, routers with NAT, and the logs of security tools all work with these five parts. If you can read a five-tuple, you can read half of all network logs.

### How many fit on one port?
A common mistake: "A server has 65535 ports, so it can have 65535 visitors." No. All visitors of a website come to port 443. The number of possible combinations with their addresses and ports is huge. The real limits are memory and settings of the server. The other direction has a limit, though: one client can have only about 28,000 connections at once to the same port of the same server, because it needs a different port on its side for each.

## Waiting and connected
A server program does three things: it asks for a socket, ties it to a port (**bind**), and begins to **listen**. From now on it waits. When a client connects, the system makes a **new** socket for this one client, and the waiting one goes on waiting.

So there are two kinds of TCP sockets, and you see both with `ss`:

| | Listening | Connected |
|---|---|---|
| State | LISTEN | ESTAB (established) |
| Other side | nobody yet: `0.0.0.0:*` | address and port of the client |
| How many | one per service | one per client |

A programmer calls the same steps socket, bind, listen, accept. The client needs only two: socket, connect.

UDP knows no connections. A UDP socket is open or it is not. `ss` calls that **UNCONN**, unconnected.

## Reading ss
`ss` (socket statistics) shows the sockets of the computer on which you type it. Without options you get everything that is connected. These options are worth learning:

| Option | Shows |
|---|---|
| `-t`, `-u` | TCP, UDP |
| `-l` | only sockets that listen |
| `-a` | all: listening and connected |
| `-n` | numbers instead of names. Faster, and clearer |
| `-p` | the program. For programs of other users you need sudo |

Many people learn one combination as a word: `ss -tulpn`. TCP, UDP, listening, program, numbers.

```
$ ss -tn
State  Recv-Q Send-Q   Local Address:Port   Peer Address:Port Process
ESTAB  0      0           10.20.4.20:7000     10.20.4.21:41233
```

| Column | Means |
|---|---|
| State | Where the connection is in its life. A later lab shows them all |
| Recv-Q | Bytes that have arrived, but the program has not read them yet |
| Send-Q | Bytes that were sent, but not confirmed yet |
| Local Address:Port | **this** computer |
| Peer Address:Port | the **other** side |

"Local" always means the computer where the command runs. On the server, local is 7000. On the client, the same connection is shown the other way round.

You can filter, too:

```
$ ss -tn dst 10.20.4.20                  only connections to this address
$ ss -tn '( dport = :443 )'              only those to port 443
$ ss -tan state established              only one state
```

The real `ss` on your own Linux also lists a line with `[::]` for IPv6 next to many services. This network has no IPv6, so you do not see it here.

### netstat, the older one
On older systems, on macOS and on Windows you find **netstat**. The options are almost the same (`netstat -tulpn`, on Windows `netstat -ano`). It writes ESTABLISHED in full. On modern Linux it is often not installed, because it belongs to the old package net-tools.

## NAT changes your side
Your private address does not exist on the internet. So the router replaces it with its public address when a packet goes out, and often it changes the port as well. It remembers each connection in a table, and turns it back when the answer comes. The outside server sees the socket pair of the router:

```
you see:         10.20.4.21:41250   to  198.51.100.10:7000
the server sees: 203.0.113.2:41250  to  198.51.100.10:7000
```

A whole company can share one address, because every connection gets its own port on the router. For investigators this means: an IP address in a log is not enough to find the person. With NAT you also need the **port** and the exact **time**.

## What this gives a defender
`ss -tnp` is one of the first commands on a computer that behaves strangely. Which programs are connected, to which address, right now? A text editor that talks to an unknown address in another country is worth a question. Attackers look at the same list after a break-in, to learn who else is there (MITRE ATT&CK T1049).

## Walkthrough
1. `nc web01 7000` in your terminal, and leave it open
2. Window web01: `ss -tn`, local side
3. The same line, other side
4. Window pc2: `nc web01 7000`
5. web01: `ss -tn` again
6. web01: `ss -tln`
7. web01: `sudo ss -tlnp`
8. web01: `netstat -tn`
9. web01: `ss -uln`
10. Ctrl+C in both chats
11. `nc -p 40100 web01 7000`, then Ctrl+C
12. `nc www.example 7000`

## Further reading
- [ss(8), Linux manual page](https://man7.org/linux/man-pages/man8/ss.8.html)
- [socket(7), Linux manual page](https://man7.org/linux/man-pages/man7/socket.7.html)
- [RFC 9293, section 3.3.1: what TCP remembers about a connection](https://www.rfc-editor.org/rfc/rfc9293#section-3.3.1)
