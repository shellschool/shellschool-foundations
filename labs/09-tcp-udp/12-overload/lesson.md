# Overload: SYN floods and full queues

## What you'll learn
- Which two waiting rooms every TCP service has
- How a SYN flood fills the first one, and how you see it
- How SYN cookies get a server through it
- How a few slow visitors can block a web server without any flood
- What you can do on the server, and what only others can do

This lab shows a simulated attack from the side of the defender. Attacking the availability of a system is a crime in most countries, also "only as a test". Nothing in this lab can be used for that.

## Down, or only full?
**Denial of service** (DoS) means: a service is not available, because somebody uses up what it needs. If many computers do it together, it is called **distributed**, DDoS. Three things can run out:

| What runs out | Example | Who can help |
|---|---|---|
| The line to the internet | UDP amplification with many gigabits | the provider, a protection service |
| The memory of the system for connections | SYN flood | you, on the server |
| The places in the program | many slow or idle connections | you, on the server |

The first question is always the same: is the server broken, or is it full? If you can log in, and the processor has nothing to do, but nobody gets a page, then look at the connections.

## Two waiting rooms
When a client knocks, its connection goes through two queues before the program sees it:

```
SYN  -->  [ SYN queue ]  --ACK-->  [ accept queue ]  -->  program
           half-open,                finished,
           state SYN-RECV            state ESTAB
```

- In the **SYN queue** wait connections for which the third step is still missing. The server has sent its SYN-ACK, and keeps a place for the client.
- In the **accept queue** wait connections that are complete. The program only has to fetch them. A quick program does that at once, so this queue is normally empty.

Both have a limit. In `ss -tln`, for listening sockets, the two columns have a special meaning: **Recv-Q** is the number of connections that wait for the program now, **Send-Q** is the limit.

## The SYN flood
The attacker sends the first step, and never the third. As the sender, he writes any address. The server answers to somebody who has never asked, and waits. Each place stays occupied for about a minute, because the server repeats its SYN-ACK several times. If the queue has 64 places, a few packets per second are enough to keep it full. Real visitors find no place, and their SYN is thrown away.

What you see:

| Command | Shows |
|---|---|
| `ss -tan state syn-recv` | many half-open connections, from addresses that you have never seen |
| `nstat -az TcpExtListenDrops` | the number of SYNs that were thrown away. It grows quickly |
| `sudo tcpdump -n 'tcp[tcpflags] == tcp-syn'` | SYN after SYN, always from another address |

Blocking the senders does not help. They are forged, and change all the time.

### SYN cookies
The remedy is an elegant idea. If the queue is full, the server keeps **no place any more**. It calculates its own sequence number from the addresses, the ports, the time and a secret. This number is the **cookie**. Then it forgets everything.

A real client answers with ACK, and this ACK contains the cookie plus one. The server calculates again. If the number fits, somebody is really there at this address, and the connection is created at this moment. A forged sender never gets the SYN-ACK, so it can never answer correctly.

Linux uses cookies only if the queue is full, and they are switched on by default:

```
$ sysctl net.ipv4.tcp_syncookies
net.ipv4.tcp_syncookies = 1
```

If you find a 0 there, somebody has changed it. `sudo sysctl -w net.ipv4.tcp_syncookies=1` works at once, but only until the next start. To make it last, it must stand in a file in `/etc/sysctl.d/`.

## Visitors who never leave
The second kind needs no forged addresses and no speed. A client opens a normal connection, finishes the handshake, and then says nothing, or one letter every few seconds. The web server waits politely. It has only a limited number of places. When all are taken, the accept queue fills up as well, and everybody else stays outside.

What you see: all connections are **ESTAB**, the processor sleeps, Recv-Q of the listening socket is full. And very often one address has by far the most connections:

```
$ ss -tn | awk '{print $5}' | cut -d: -f1 | sort | uniq -c | sort -rn | head
    114 198.51.100.66
      2 203.0.113.40
```

Here the sender is **real**, because the handshake was finished. So a block works:

1. `sudo ufw deny from 198.51.100.66`. Rules are read from top to bottom, so a rule that denies must stand **before** those that allow. If there are rules already: `sudo ufw insert 1 deny from ...`
2. A new rule does not touch connections that are already open. Cut them: `sudo ss -K dst 198.51.100.66`

Be careful. Behind one address there can be a whole company with NAT, or a large mobile network. Look at what the address did before you lock it out.

### Limits instead of hunting
Next time it is another address, or a thousand. So a server needs rules of its own:

| Setting in nginx | Does |
|---|---|
| `client_header_timeout 10s;` | Whoever has not sent a complete request after 10 seconds must go. The default is 60 |
| `limit_conn` | At most so many connections for each address |
| `limit_req` | At most so many requests per second for each address |
| `worker_connections` | More places for everybody |

A proxy or a content delivery network in front of the server takes most of this work away. After each change of nginx: `sudo nginx -t` tests the file, `sudo systemctl reload nginx` reads it again, without cutting anybody off.

## During the incident
Keep notes with times. Change one thing at a time, and look at the effect. Tell people early that you are working on it. And check your other systems: sometimes a loud attack is only there to distract you from a quiet one.

## Walkthrough
1. `curl http://web01/`, and in the window web01: `ss -tan`
2. web01: `ss -tan`, once more
3. web01: `sysctl net.ipv4.tcp_max_syn_backlog`
4. `curl -m 5 http://web01/`, and in the window web01: `nstat -az TcpExtListenDrops`
5. web01: `cat /etc/sysctl.d/*`
6. web01: `sudo sysctl -w net.ipv4.tcp_syncookies=1`
7. `curl http://web01/`
8. web01: `sudo nano /etc/sysctl.d/10-old-tuning.conf`
9. web01: `ss -tan`, and `ss -tln`
10. web01: `ss -tn | awk '{print $5}' | cut -d: -f1 | sort | uniq -c`
11. web01: `sudo ufw deny from 198.51.100.66`, the rules for 22 and 80, `sudo ufw enable`, `sudo ss -K dst 198.51.100.66`
12. web01: `sudo nano /etc/nginx/nginx.conf`, `sudo nginx -t`, `sudo systemctl reload nginx`

## Further reading
- [RFC 4987: TCP SYN flooding attacks and common mitigations](https://www.rfc-editor.org/rfc/rfc4987)
- [Understanding and responding to DDoS attacks, CISA](https://www.cisa.gov/resources-tools/resources/understanding-and-responding-distributed-denial-service-attacks)
- [tcp(7), Linux manual page: tcp_syncookies and tcp_max_syn_backlog](https://man7.org/linux/man-pages/man7/tcp.7.html)
