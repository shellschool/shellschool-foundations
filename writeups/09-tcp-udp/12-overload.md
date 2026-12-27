# Overload: SYN floods and full queues

The website is gone, but the server is not down. Its waiting room is full. Find out which kind of overload it is, and get the real visitors back in.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/09-tcp-udp/12-overload) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## A quiet morning

### 1. First see how it looks when all is well: load `http://web01/`, and look at the sockets of web01 with `ss -tan`

Before anything happens, look at the normal state. Without it, you cannot say later what is unusual. Experienced people call that a baseline.

```
curl http://web01/
[web01] ss -tan
```

## Half-open

### 2. It has begun. Look at `ss -tan` on `web01` again. In which state are dozens of connections now?

A minute later, the telephone rings: the page does not load. Compare with what you have just seen. The list has become very long.

- The same command in the window web01: `ss -tan`
- The first column. Nearly all new lines have the same state.

**Answer:** `SYN-RECV`

### 3. The kernel keeps only a certain number of such half-open connections. How many, on this server?

For every half-open connection the server keeps a place. It has only so many of them. If all are taken, a new visitor is not even greeted.

- It is a setting of the kernel. `sysctl` reads it.
- `sysctl net.ipv4.tcp_max_syn_backlog` in the window web01

**Answer:** `64`

### 4. Load the page once more, with 5 seconds of patience: `curl -m 5 http://web01/`. Then ask the kernel of `web01` how many SYNs it had to throw away: `nstat -az TcpExtListenDrops`

Feel it like a visitor: your SYN goes out, and nobody answers. The kernel throws it away silently, but it counts.

```
curl -m 5 http://web01/
[web01] nstat -az TcpExtListenDrops
```

### 5. Linux has a remedy, and here it is switched off. Which setting is it? Look into `/etc/sysctl.d/` on `web01`

Every Linux of today can survive such a flood. This one cannot, because somebody has switched off the protection. The trace is in a file that nobody has read for years.

- The files with settings are in `/etc/sysctl.d/`.
- `cat /etc/sysctl.d/10-old-tuning.conf` in the window web01. One value is 0.

**Answer:** `net.ipv4.tcp_syncookies`

### 6. Switch it on, now, while the flood is running

With cookies, the server does not keep a place any more when the queue is full. It hides all it must know in its answer. No restart is needed, the change works at once.

```
[web01] sudo sysctl -w net.ipv4.tcp_syncookies=1
```

### 7. Load the page again. The flood is still there, but you get in

The flood has not become smaller. The queue is as full as before. But your ACK carries the cookie, and that is your ticket.

```
curl http://web01/
```

### 8. After the next start, the old value would be back. Correct it in the file as well

What you have set with `-w` lives only in the memory. At the next start, Linux reads the files again, and the old mistake would be back. Many repairs fail for exactly this reason.

```
[web01] sudo sed -i 's/tcp_syncookies = 0/tcp_syncookies = 1/' /etc/sysctl.d/10-old-tuning.conf
```

## The guests who stay

### 9. The flood is over, and still Paige calls: the page does not load! Look at `ss -tan` on `web01`. In which state are the connections of port 80 this time?

The flood has stopped, but Paige calls again. It looks similar from outside: the page does not load. Look closely, because this time it is something else.

- `ss -tan` in the window web01. The last SYN-RECV lines disappear within a minute.
- Look at the many new lines with port 80.

**Answer:** `ESTAB`

### 10. Who occupies all the places? Which address has by far the most connections?

Let the computer count. Take the column with the other side, cut off the port, sort, and count equal lines.

- The command is in the task. Try to understand each part of it.
- `ss -tn | awk '{print $5}' | cut -d: -f1 | sort | uniq -c`

**Answer:** `198.51.100.66`

### 11. Lock this address out with `ufw`, and cut its open connections

Here the sender is real, because it has answered. So the firewall can help. But a rule works only for new connections. Those that are open must be cut by hand.

```
[web01] sudo ufw deny from 198.51.100.66
[web01] sudo ufw allow 22/tcp
[web01] sudo ufw allow 80/tcp
[web01] sudo ufw --force enable
[web01] sudo ss -K dst 198.51.100.66
```

### 12. The next one will come from another address. nginx should not wait for ever: set `client_header_timeout 10s;` in the `http` part of `/etc/nginx/nginx.conf`, and reload nginx

You cannot hunt addresses all day. Give the server a rule: whoever does not say what he wants within ten seconds must leave. A normal browser needs a fraction of a second.

```
[web01] sudo sed -i '/^http {/a\    client_header_timeout 10s;' /etc/nginx/nginx.conf
[web01] sudo nginx -t
[web01] sudo systemctl reload nginx
```
