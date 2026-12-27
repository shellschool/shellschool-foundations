# A quiet morning
## normal > Down, or only full?
Before anything happens, look at the normal state. Without it, you cannot say later what is unusual. Experienced people call that a baseline.
? `curl http://web01/` in your terminal.
? Then in the window web01: `ss -tan`
? A few lines: two sockets that listen, and maybe your own connection.
! curl http://web01/
! [web01] ss -tan
~ if typed(/^curl .*web01/) && !typed(/^(sudo )?ss /): The page is fine. Now look at the sockets in the window web01: `ss -tan`
# Half-open
## state > The SYN flood
A minute later, the telephone rings: the page does not load. Compare with what you have just seen. The list has become very long.
? The same command in the window web01: `ss -tan`
? The first column. Nearly all new lines have the same state.
? **SYN-RECV**: the first step has arrived, the answer is sent, and the third step is missing.
! [web01] ss -tan
~ ans LISTEN: Those are the two waiting sockets from before. Which state have the many others?
~ ans ESTAB: Look at the long list. The handshake is not finished there.
## limit > Two waiting rooms
For every half-open connection the server keeps a place. It has only so many of them. If all are taken, a new visitor is not even greeted.
? It is a setting of the kernel. `sysctl` reads it.
? `sysctl net.ipv4.tcp_max_syn_backlog` in the window web01
? There are **64** places. Normal is 512 or more.
! [web01] sysctl net.ipv4.tcp_max_syn_backlog
~ ans 512: That would be a normal value. Look at what is set here.
~ ans 4096: That is `somaxconn`, the limit for the other queue. Look for the word syn in the name.
## gone > The SYN flood
Feel it like a visitor: your SYN goes out, and nobody answers. The kernel throws it away silently, but it counts.
? In your terminal: `curl -m 5 http://web01/`. The `-m` limits your patience to 5 seconds.
? In the window web01: `nstat -az TcpExtListenDrops`
? Ask twice, some seconds apart, and see how the number grows.
! curl -m 5 http://web01/
! [web01] nstat -az TcpExtListenDrops
~ cmd /^nstat$/: That shows everything that has changed. With the name you see only this counter: `nstat -az TcpExtListenDrops`
## why > SYN cookies
Every Linux of today can survive such a flood. This one cannot, because somebody has switched off the protection. The trace is in a file that nobody has read for years.
? The files with settings are in `/etc/sysctl.d/`.
? `cat /etc/sysctl.d/10-old-tuning.conf` in the window web01. One value is 0.
? It is **net.ipv4.tcp_syncookies**
! [web01] cat /etc/sysctl.d/10-old-tuning.conf
~ ans net.ipv4.tcp_max_syn_backlog: That one makes it worse. But which one switches something off completely, with 0?
## cookies > SYN cookies
With cookies, the server does not keep a place any more when the queue is full. It hides all it must know in its answer. No restart is needed, the change works at once.
? `sudo sysctl -w` with the name and the new value. The password is `shellschool`.
? `sudo sysctl -w net.ipv4.tcp_syncookies=1`
? Do it in the window web01.
! [web01] sudo sysctl -w net.ipv4.tcp_syncookies=1
~ cmd /^sysctl -w/: Only root may change the kernel. Put `sudo` in front.
~ cmd /^sudo ufw deny from 192\.0\.2/: The senders are forged. The next SYN comes from another address. Give the server its cookies instead.
## back > SYN cookies
The flood has not become smaller. The queue is as full as before. But your ACK carries the cookie, and that is your ticket.
? `curl http://web01/`
? If you like, look afterwards at `nstat -az 'TcpExtSyncookies*'` on web01.
? The page is there again, for you and for the shipping companies.
! curl http://web01/
~ if ctl(web01, net.ipv4.tcp_syncookies, 0): The cookies are still switched off. `sudo sysctl -w net.ipv4.tcp_syncookies=1` in the window web01.
## keep > SYN cookies
What you have set with `-w` lives only in the memory. At the next start, Linux reads the files again, and the old mistake would be back. Many repairs fail for exactly this reason.
? Open `/etc/sysctl.d/10-old-tuning.conf` on web01 with `sudo nano`.
? Change the 0 behind tcp_syncookies to 1. You may also delete the line, because 1 is the default.
? In one line: `sudo sed -i 's/tcp_syncookies = 0/tcp_syncookies = 1/' /etc/sysctl.d/10-old-tuning.conf`
! [web01] sudo sed -i 's/tcp_syncookies = 0/tcp_syncookies = 1/' /etc/sysctl.d/10-old-tuning.conf
~ cmd /^(nano|sed .*) \/etc\/sysctl\.d/: The file belongs to root. Put `sudo` in front.
# The guests who stay
## again > Visitors who never leave
The flood has stopped, but Paige calls again. It looks similar from outside: the page does not load. Look closely, because this time it is something else.
? `ss -tan` in the window web01. The last SYN-RECV lines disappear within a minute.
? Look at the many new lines with port 80.
? **ESTAB**: these handshakes are complete. Somebody is really connected, and says nothing.
! [web01] ss -tan
~ ans SYN-RECV: Those are the last ones of the flood. They disappear within a minute. Which state have the many others?
~ ans CLOSE-WAIT: Not this time. Look at the first column of the lines with port 80.
## culprit > Visitors who never leave
Let the computer count. Take the column with the other side, cut off the port, sort, and count equal lines.
? The command is in the task. Try to understand each part of it.
? `ss -tn | awk '{print $5}' | cut -d: -f1 | sort | uniq -c`
? One address has more than a hundred: **198.51.100.66**
! [web01] ss -tn | awk '{print $5}' | cut -d: -f1 | sort | uniq -c
~ ans 10.20.4.20: That is web01 itself. Take the column of the other side.
~ if typed(/uniq -c/) && !typed(/cut -d:/): With the port, every line is different, and nothing adds up. Cut it off: `cut -d: -f1`
## throw > Visitors who never leave
Here the sender is real, because it has answered. So the firewall can help. But a rule works only for new connections. Those that are open must be cut by hand.
? First the rules: `sudo ufw deny from 198.51.100.66`, `sudo ufw allow 22/tcp`, `sudo ufw allow 80/tcp`. Then `sudo ufw enable`, and `y`.
? Then cut: `sudo ss -K dst 198.51.100.66`
? The deny must stand before the allow, because the first rule that fits decides.
! [web01] sudo ufw deny from 198.51.100.66
! [web01] sudo ufw allow 22/tcp
! [web01] sudo ufw allow 80/tcp
! [web01] sudo ufw --force enable
! [web01] sudo ss -K dst 198.51.100.66
~ if devLike(web01, /198\.51\.100\.66/) && conn(web01, 198.51.100.66, *): The rule stands, but the old connections live on. `sudo ss -K dst 198.51.100.66`
~ if ss-kill >= 1 && !devLike(web01, /198\.51\.100\.66/): You have cut them, and they come back at once. First the rule in the firewall, then cut again.
~ if devLike(web01, /198\.51\.100\.66/) && noreach(pc1, web01, 80): Now the real visitors are locked out as well. `sudo ufw allow 80/tcp`
## patience > Limits instead of hunting
You cannot hunt addresses all day. Give the server a rule: whoever does not say what he wants within ten seconds must leave. A normal browser needs a fraction of a second.
? `sudo nano /etc/nginx/nginx.conf`. The line belongs between `http {` and its closing bracket, with a semicolon at the end.
? In one line: `sudo sed -i '/^http {/a\    client_header_timeout 10s;' /etc/nginx/nginx.conf`
? Then `sudo nginx -t`, and `sudo systemctl reload nginx`
! [web01] sudo sed -i '/^http {/a\    client_header_timeout 10s;' /etc/nginx/nginx.conf
! [web01] sudo nginx -t
! [web01] sudo systemctl reload nginx
~ if fileLike(web01:/etc/nginx/nginx.conf, /client_header_timeout/) && !typed(/(reload|restart)/): The line is there, but nginx has not read it yet. `sudo systemctl reload nginx`
~ if fileLike(web01:/etc/nginx/nginx.conf, /client_header_timeout +\d+s? *$/m): The semicolon at the end is missing. nginx will not accept the file.
