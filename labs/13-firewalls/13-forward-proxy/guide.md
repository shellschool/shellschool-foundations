# At the door
## try > A friend who goes shopping for you
With `-x`, curl does not go to the web server. It asks the proxy to fetch the page. Try it and read the answer.
! curl -x http://proxy01:3128 http://www.example/
? The form is `curl -x http://PROXY:PORT ADDRESS`.
? `curl -x http://proxy01:3128 http://www.example/`
~ if typed(/^curl +http/): Without `-x` you go directly. That works too, and later you will close this way.
~ if curl-failed ~ /1080/: curl has tried port 1080, because no port was given. Write `proxy01:3128`.
## code > Reading access.log
Everything that passes the proxy leaves a line, also what is forbidden. Go to the server and read it.
! [proxy01] sudo tail -n 1 /var/log/squid/access.log
? In the window `proxy01`: `sudo tail -n 1 /var/log/squid/access.log`.
? The columns are separated by spaces: time, duration, client, result.
? It is **TCP_DENIED/403**
~ ans 403: This is the HTTP code. The result stands in front of it, in the same column.
~ ans get: This is the method, in column 6.
## office > Access rules
At the moment, only one line counts: `http_access deny all`. Put your lines above it. First give the office a name, then allow it.
! [proxy01] sudo sed -i 's|^# INSERT YOUR OWN RULES HERE|&\nacl office src 10.20.4.0/24\nhttp_access allow office|' /etc/squid/squid.conf
! [proxy01] sudo squid -k parse 2>&1 | tail -n 3
! [proxy01] sudo squid -k reconfigure
! curl -x http://proxy01:3128 http://www.example/
? `sudo nano /etc/squid/squid.conf`, and there two lines: an `acl` of the type `src`, and a line `http_access allow`.
? `acl office src 10.20.4.0/24` and `http_access allow office`, both above `http_access deny all`.
? Then `sudo squid -k parse`, `sudo squid -k reconfigure`, and on `pc1` the curl again
~ if squid-parse == bad: The file has a mistake. Read the line that begins with `FATAL: Bungled`. The old rules are still running.
~ if squid(proxy01, src=10.20.30.15 url=http://www.example/, allow): Now the guests can use it, too. The list should contain only `10.20.4.0/24`.
~ if squid(proxy01, src=10.20.4.21 url=http://www.example/, allow): The rule is right. Fetch the page once more from `pc1`.
~ if fileLike(proxy01:/etc/squid/squid.conf, /allow office/) && squid(proxy01, src=10.20.4.21 url=http://www.example/, deny): The file is changed, but the running proxy does not know it, or your line stands below `deny all`. `sudo squid -k reconfigure`
## face > A friend who goes shopping for you
A web server writes down who visits it. Look at yourself from its side, once directly and once through the proxy.
! curl http://web01/
! curl -x http://proxy01:3128 http://web01/
? The answer of the intranet ends with an address. The first time, it is your own.
? The second time, it is the address of the one who has really knocked.
? You come from **10.20.8.8**, the proxy
~ ans 10.20.4.21: That is the first answer, without the proxy.
# What is forbidden
## block > Access rules
The list goes into a file of its own, so that Lily can change it without touching the configuration. Think about `www.streamfin.example`, and about the order of the lines.
! [proxy01] printf '.streamfin.example\n.chatterly.example\n' | sudo tee /etc/squid/blocked.txt
! [proxy01] sudo sed -i 's|^http_access allow office|acl blocked dstdomain "/etc/squid/blocked.txt"\nhttp_access deny blocked\n&|' /etc/squid/squid.conf
! [proxy01] sudo squid -k reconfigure
? A dot in front of the domain means: and everything below it. One domain on each line.
? In the configuration: `acl blocked dstdomain "/etc/squid/blocked.txt"`, with the quotes.
? `http_access deny blocked` must stand **above** `http_access allow office`. Then `sudo squid -k reconfigure`
~ if fileLike(proxy01:/etc/squid/blocked.txt, /^streamfin\.example[^]*^\.streamfin|^\.streamfin[^]*^streamfin\.example/m): Both `streamfin.example` and `.streamfin.example` stand in the list. Squid refuses that. Keep only the form with the dot. `sudo squid -k parse` shows the error.
~ if squid(proxy01, src=10.20.4.21 url=http://streamfin.example/ user=paige at=09:00, deny) && squid(proxy01, src=10.20.4.21 url=http://www.streamfin.example/ user=paige at=09:00, allow): `streamfin.example` is blocked, `www.streamfin.example` is not. Write a dot in front: `.streamfin.example`.
~ if squid(proxy01, src=10.20.4.21 url=http://notstreamfin.example/ user=paige, deny): You also block `notstreamfin.example`, a blog about fish. Use `dstdomain` and not a pattern.
~ if fileLike(proxy01:/etc/squid/squid.conf, /deny blocked/) && squid(proxy01, src=10.20.4.21 url=http://streamfin.example/ user=paige at=09:00, allow): The line is there, but something above it already allows everything. Or the proxy has not loaded the file.
## https > What it sees
With http, the proxy reads the whole address. Now the same with an encrypted page.
! curl -x http://proxy01:3128 https://bank.example/accounts/4711
! [proxy01] sudo tail -n 1 /var/log/squid/access.log
? First `curl -x http://proxy01:3128 https://bank.example/accounts/4711`, then the last line of the log.
? Column 6 is the method, column 7 the address. It says only `bank.example:443`.
? It is **CONNECT**: please open a tunnel to this server
~ ans get: This is what curl says to the bank, inside the tunnel. What has it said to the proxy?
~ ans tcp_tunnel: This is the result, column 4. The method is in column 6.
## tunnel > What it sees
A tunnel to port 22 is not a web page. Jason has switched off the line that forbids it, and left a comment. At least he was honest.
! [proxy01] sudo sed -i 's|^#http_access deny CONNECT|http_access deny CONNECT|' /etc/squid/squid.conf
! [proxy01] sudo squid -k reconfigure
? Look for `CONNECT` in `/etc/squid/squid.conf`. The line begins with `#`.
? `http_access deny CONNECT !SSL_ports` means: forbid tunnels to all ports that are not in the list `SSL_ports`.
? Remove the `#`, then `sudo squid -k reconfigure`
~ if squid(proxy01, src=10.20.4.21 url=connect:bank.example:443 user=paige, deny): Now https does not work at all. The `!` in front of `SSL_ports` is important.
~ if squid(proxy01, src=10.20.4.21 url=connect:home.example:22 user=paige, deny) && squid(proxy01, src=10.20.4.21 url=connect:home.example:8022 user=paige, allow): Port 22 is closed, but he can take another port. Forbid all except 443: `http_access deny CONNECT !SSL_ports`.
# Names and times
## names > Names instead of addresses
Behind one address, many people can sit. Put yourself on the list first, so that you do not lock yourself out. Then replace "the office" with "the office, and only with a name".
! [proxy01] sudo htpasswd -b /etc/squid/users ops harbour-7
! [proxy01] sudo sed -i 's|^http_access allow office|auth_param basic program /usr/lib/squid/basic_ncsa_auth /etc/squid/users\nauth_param basic realm Harbourline proxy\nacl known proxy_auth REQUIRED\nhttp_access allow office known|' /etc/squid/squid.conf
! [proxy01] sudo squid -k reconfigure
? `sudo htpasswd /etc/squid/users ops` asks for a password. Without `-c`, because `-c` would delete the others.
? In the configuration: `auth_param basic program /usr/lib/squid/basic_ncsa_auth /etc/squid/users`, and below it `acl known proxy_auth REQUIRED`.
? Change the allow line into `http_access allow office known`. Then `sudo squid -k reconfigure`
~ if squid-parse == bad: Read the error. `auth_param` must stand above the `acl` with `proxy_auth`.
~ if squid(proxy01, src=10.20.30.15 url=http://www.example/ user=paige, allow): A guest with a password gets in. Put `office` and `known` into **one** line, then both must fit.
~ if pwcheck(proxy01, /etc/squid/users, ops) && squid(proxy01, src=10.20.4.21 url=http://www.example/, allow): The password file is ready, but the proxy still lets everybody in without a name. Is there an old line `http_access allow office`?
~ if squid(proxy01, src=10.20.4.21 url=http://www.example/, auth) && !pwcheck(proxy01, /etc/squid/users, ops): The proxy asks for names. Yours is not in `/etc/squid/users`.
## named > Names instead of addresses
Without a name, you get the code 407. With `-U`, curl sends name and password to the proxy. The small `-u` would be for the web server.
! curl -x http://proxy01:3128 -U ops:harbour-7 http://www.example/
? `curl -x http://proxy01:3128 -U NAME:PASSWORD http://www.example/`
? Take the password that you have given to `htpasswd`.
? If you have forgotten it, set a new one: `sudo htpasswd /etc/squid/users ops`, and `sudo squid -k reconfigure`
~ if curl-proxy ~ /^407/: 407 means that name or password was missing or wrong. A new password counts after `sudo squid -k reconfigure`.
## lunch > Access rules
An exception from a prohibition stands above the prohibition. This line needs four things at once: office, films, lunch, a name.
! [proxy01] sudo sed -i '/^http_access deny blocked/d; /^acl blocked/d' /etc/squid/squid.conf
! [proxy01] sudo sed -i 's|^http_access allow office known|acl blocked dstdomain "/etc/squid/blocked.txt"\nacl films dstdomain .streamfin.example\nacl lunch time MTWHF 12:00-13:00\nhttp_access allow office films lunch known\nhttp_access deny blocked\n&|' /etc/squid/squid.conf
! [proxy01] sudo squid -k reconfigure
? Two more lists: `acl films dstdomain .streamfin.example` and `acl lunch time MTWHF 12:00-13:00`.
? One line that needs them all: `http_access allow office films lunch known`.
? It must stand above `http_access deny blocked`, and below the lines that define `office` and `known`. Then `sudo squid -k reconfigure`
~ if squid-parse == bad: `ACL not found` means that a list is used before it is defined. Move the `acl` lines up.
~ if squid(proxy01, src=10.20.4.24 url=http://chatterly.example/ user=tyler at=12:30, allow): At lunch, Chatterly is open, too. Your line needs a list that contains only Streamfin.
~ if squid(proxy01, src=10.20.4.24 url=http://streamfin.example/ user=tyler at=15:00, allow): Now Streamfin is open the whole day. All lists must stand in one line, so that all of them must fit.
~ if fileLike(proxy01:/etc/squid/squid.conf, /time +\S* *12:00/) && squid(proxy01, src=10.20.4.24 url=http://streamfin.example/ user=tyler at=12:30, deny): At 12:30 it is still forbidden. Does your allow line stand above `http_access deny blocked`? Is the file loaded?
# The rest of the house
## around > No way around
All this work is worth nothing if a colleague leaves out `-x`. The firewall must send everybody to the proxy. Servers inside stay reachable.
! [fw1] sudo nft add rule ip filter forward ip saddr != 10.20.8.8 oifname "eth1" tcp dport { 80, 443 } drop
? On `fw1`, table `ip filter`, chain `forward`. The card to the internet is `eth1`.
? You want to drop what does **not** come from `10.20.8.8`: `ip saddr != 10.20.8.8`.
? `sudo nft add rule ip filter forward ip saddr != 10.20.8.8 oifname "eth1" tcp dport { 80, 443 } drop`
~ if noreach(proxy01, 198.51.100.10, 80): Now the proxy does not get out either, and nobody has web pages. Make an exception for `10.20.8.8`.
~ if noreach(pc1, web01, 80): The intranet is not reachable any more. Limit the rule to `oifname "eth1"`.
~ if noreach(pc1, 198.51.100.10, 80) && reach(pc1, 198.51.100.10, 443): Port 80 is closed, port 443 is still open.
~ if noreach(pc1, 198.51.100.10, 80) && reach(guest1, 198.51.100.10, 80): The office is stopped, but the guests still go around. The rule should hit everybody except the proxy.
## env > No way around
Programs look for a few variables. Do not forget the exception, otherwise the intranet would see the proxy instead of you.
! export http_proxy=http://ops:harbour-7@proxy01:3128 https_proxy=http://ops:harbour-7@proxy01:3128 no_proxy=web01,localhost
! curl http://www.example/
! curl http://web01/
? `export http_proxy=http://NAME:PASSWORD@proxy01:3128`
? `export no_proxy=web01`
? Then `curl http://www.example/`, and after it `curl http://web01/`
~ if curl-env == web01: `web01` was fetched through the proxy. Set `no_proxy=web01`, and do both again.
~ if curl-proxy ~ /^407/: The proxy wants name and password in the variable: `http://ops:PASSWORD@proxy01:3128`.
~ if typed(/^(http_proxy|no_proxy)=/): Without `export`, the variable stays in the shell, and curl does not see it.
## most > Reading access.log
Nobody reads 400 lines. Let `awk` add up column 5, the bytes, for each name in column 8.
! awk '{s[$8]+=$5} END {for (u in s) print s[u], u}' ~/depot.log | sort -n
? The columns: 3 client, 5 bytes, 7 address, 8 user.
? `awk '{s[$8]+=$5} END {for (u in s) print s[u], u}' ~/depot.log | sort -n`
? The last line is **tyler**, with a lot of Streamfin
~ ans lily: She is second. Did you sort by numbers? `sort -n`
~ ans -: That is no user at all. This will be interesting in the next task.
## beacon > Reading access.log
A person sleeps, has lunch, and reads different pages. A program does not. Look at the lines without a name.
! awk '$8 == "-" {n[$3 " " $7 " " $5]++} END {for (k in n) print n[k], k}' ~/depot.log
? Column 8 is `-` when nobody has signed in: `awk '$8 == "-"' ~/depot.log | head`.
? Look at the time in column 1: exactly 300 seconds from line to line. The size is always 1184 bytes.
? It is **10.20.9.41**. This machine needs a visit, and until then a place on the list of blocked addresses
~ ans status-sync.example: This is the server on the other side. Which machine calls it?
~ ans 198.51.100.201: This is the address of the server. The client is in column 3.
