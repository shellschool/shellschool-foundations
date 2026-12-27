# Goodbye: how connections end

## What you'll learn
- The orderly end with FIN, and why it can take four segments
- The rude end with RST, and who sends one
- The states of a TCP connection, as `ss` shows them
- Why TIME-WAIT is healthy and CLOSE-WAIT is a warning
- To find a program that leaks connections

## The orderly goodbye
A TCP connection consists of two streams, one in each direction. Each side closes **its own** stream when it has nothing more to say. It sends a segment with **FIN**: finished. The other side confirms with ACK, and may go on talking for as long as it wants. Then it sends its own FIN.

| Segment | From | Says |
|---|---|---|
| 1 | A | FIN: I have said everything |
| 2 | B | ACK: understood |
| 3 | B | FIN: I have said everything, too |
| 4 | A | ACK: understood. Goodbye |

If B has nothing left to send, it puts 2 and 3 into one segment. Then the goodbye takes only **three**. In recordings you see both. The side that sends the first FIN closes **actively**, the other one **passively**. This is important for the states below.

A connection of which only one direction is closed is called half-closed. The command `nc -N` uses that: it sends a file, closes its direction, and waits for the answer.

## The rude goodbye
**RST**, reset, is no goodbye. It means: stop, there is nothing here. No answer is expected, and data that is still on the way is thrown away. You meet it in these cases:

| Case | What happened |
|---|---|
| Directly after a SYN | No program waits on this port: Connection refused |
| In the middle of a connection | A program crashed or was killed, or closed although data was still waiting |
| After a long pause | One side has forgotten the connection, for example after a restart |
| From a device in between | Some firewalls send RST to both sides to cut a connection |

The program that is hit reports **Connection reset by peer**. Anybody on the way can forge an RST, because TCP itself has no secret. This has been used for censorship and against file sharing.

An administrator can cut a connection by hand: `sudo ss -K dst 10.20.4.21`. It closes the sockets on this computer that fit the filter, and the other side gets an RST.

## The states
`ss -tan` shows where each connection is in its life:

| State | Means | How long |
|---|---|---|
| LISTEN | A program waits for clients | as long as the program runs |
| SYN-SENT | I have knocked, no answer yet | seconds. Many of them: something is not reachable |
| SYN-RECV | Somebody has knocked, I have answered, the third step is missing | very short. Many of them: maybe a SYN flood |
| **ESTAB** | Open in both directions | as long as you like |
| FIN-WAIT-1 | I have sent FIN, not confirmed yet | very short |
| FIN-WAIT-2 | My FIN is confirmed. I wait for the FIN of the other side | on Linux at most 60 seconds, once the program is gone |
| **CLOSE-WAIT** | The other side has finished. **My** program has not closed yet | as long as the program wants |
| LAST-ACK | I have sent my FIN as the second one, and wait for its ACK | very short |
| **TIME-WAIT** | Everything is over. I keep the memory for a while | 60 seconds on Linux |
| CLOSING | Both have sent FIN at the same moment | very short, rare |

The way of the side that closes first: ESTAB, FIN-WAIT-1, FIN-WAIT-2, TIME-WAIT.
The way of the other side: ESTAB, CLOSE-WAIT, LAST-ACK.

`netstat` writes them with an underscore, for example TIME_WAIT. On Windows, too.

### TIME-WAIT: healthy
The side that closed first remembers the connection for a minute. There are two reasons:

- If the last ACK got lost, the other side sends its FIN again. Somebody must be there to answer.
- A late segment of the old connection must not fall into a new one with the same five-tuple.

A busy proxy or web server has thousands of them, and each needs hardly any memory. Beginners often want to "fix" that. It is only a problem for a computer that opens very many connections to one single target, because each occupies a local port. `ss -tano` shows the time that is left. The minute is built into Linux and cannot be changed with a setting.

### CLOSE-WAIT: a warning
In this state, the ball is in the field of the local program. The other side has said goodbye, the system has confirmed it, and now the program must close its socket. If a program forgets that, the connection stays for ever. No timer removes it.

One or two for a moment are normal. A number that only grows is a **connection leak**, a fault in the program. Each connection costs a file descriptor (Linux treats sockets like files). When the limit is reached, the log says `too many open files`, and no new client gets in. A restart helps, because the end of the program closes everything. Then the counting begins again. That is why some services "need" a restart every week.

An attacker can use this on purpose: he opens connections to such a service, hangs up, and lets the leak do the work.

## How to investigate
```
$ ss -tan | awk 'NR>1{print $1}' | sort | uniq -c        how many in each state?
$ sudo ss -tanp state close-wait                         which program?
$ ss -tan state time-wait | wc -l                        how many are cooling down?
$ watch -n 5 'ss -tan state close-wait | wc -l'          does the number grow?
```

Look from both ends, if you can. A connection in CLOSE-WAIT on the server is in FIN-WAIT-2 on the client. After a minute the client has given up and forgotten it. The server still holds its half.

## Walkthrough
1. Packet Viewer, `eth0`. Then `curl http://web01/`, and click the first [FIN, ACK]
2. Its source address
3. Count from there to the end
4. `ss -tan`
5. `curl http://web01/`, and at once `ss -tano`
6. `nc web01 7000`. Then in the window web01: `sudo ss -K dst 10.20.4.21`
7. The last line of this connection in the Packet Viewer
8. Window app01: `ss -tan`
9. Window app01: `sudo ss -tanp state close-wait`
10. Window pc2: `ss -tan dst app01`
11. Window app01: `cat /etc/manifestd.conf`
12. `sudo nano /etc/manifestd.conf`, then `sudo systemctl restart manifestd`

## Further reading
- [RFC 9293, section 3.6: Closing a connection](https://www.rfc-editor.org/rfc/rfc9293#section-3.6)
- [This is strictly a violation of the TCP specification, Cloudflare, about CLOSE-WAIT](https://blog.cloudflare.com/this-is-strictly-a-violation-of-the-tcp-specification/)
- [tcp(7), Linux manual page](https://man7.org/linux/man-pages/man7/tcp.7.html)
