# Forward proxies

The office goes to the web through one door, and at this door somebody writes a list. Set up the access rules of a Squid proxy, ask for names, close a secret tunnel, and find a machine that calls home.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/13-firewalls/13-forward-proxy) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## At the door

### 1. Ask the proxy for a page: `curl -x http://proxy01:3128 http://www.example/`. Does it want you?

With `-x`, curl does not go to the web server. It asks the proxy to fetch the page. Try it and read the answer.

```
curl -x http://proxy01:3128 http://www.example/
```

### 2. In the window `proxy01`, read the last line of `/var/log/squid/access.log`. Which **result** stands in the fourth column?

Everything that passes the proxy leaves a line, also what is forbidden. Go to the server and read it.

- In the window `proxy01`: `sudo tail -n 1 /var/log/squid/access.log`.
- The columns are separated by spaces: time, duration, client, result.

**Answer:** `tcp_denied/403`

### 3. Open `/etc/squid/squid.conf`. Allow the network of the office, `10.20.4.0/24`, and nobody else. Load the file, and try again

At the moment, only one line counts: `http_access deny all`. Put your lines above it. First give the office a name, then allow it.

```
[proxy01] sudo sed -i 's|^# INSERT YOUR OWN RULES HERE|&\nacl office src 10.20.4.0/24\nhttp_access allow office|' /etc/squid/squid.conf
[proxy01] sudo squid -k parse 2>&1 | tail -n 3
[proxy01] sudo squid -k reconfigure
curl -x http://proxy01:3128 http://www.example/
```

### 4. The intranet says who you are. Compare `curl http://web01/` with `curl -x http://proxy01:3128 http://web01/`. From which **address** do you come the second time?

A web server writes down who visits it. Look at yourself from its side, once directly and once through the proxy.

- The answer of the intranet ends with an address. The first time, it is your own.
- The second time, it is the address of the one who has really knocked.

**Answer:** `10.20.8.8`

## What is forbidden

### 5. Block Streamfin and Chatterly with **all** their subdomains. Write the domains into `/etc/squid/blocked.txt`. Other sites must not suffer, for example `notstreamfin.example`

The list goes into a file of its own, so that Lily can change it without touching the configuration. Think about `www.streamfin.example`, and about the order of the lines.

```
[proxy01] printf '.streamfin.example\n.chatterly.example\n' | sudo tee /etc/squid/blocked.txt
[proxy01] sudo sed -i 's|^http_access allow office|acl blocked dstdomain "/etc/squid/blocked.txt"\nhttp_access deny blocked\n&|' /etc/squid/squid.conf
[proxy01] sudo squid -k reconfigure
```

### 6. Fetch `https://bank.example/accounts/4711` through the proxy, and look for it in the log. The path is not there! Which **method** has your curl used for the proxy?

With http, the proxy reads the whole address. Now the same with an encrypted page.

- First `curl -x http://proxy01:3128 https://bank.example/accounts/4711`, then the last line of the log.
- Column 6 is the method, column 7 the address. It says only `bank.example:443`.

**Answer:** `connect`

### 7. Through CONNECT, everything can hide. Jason has opened a way to `home.example`, port 22. Allow tunnels only to port **443** again

A tunnel to port 22 is not a web page. Jason has switched off the line that forbids it, and left a comment. At least he was honest.

```
[proxy01] sudo sed -i 's|^#http_access deny CONNECT|http_access deny CONNECT|' /etc/squid/squid.conf
[proxy01] sudo squid -k reconfigure
```

## Names and times

### 8. Give yourself the user `ops` in `/etc/squid/users` with `htpasswd`. Then let the proxy ask for a **name and password**

Behind one address, many people can sit. Put yourself on the list first, so that you do not lock yourself out. Then replace "the office" with "the office, and only with a name".

```
[proxy01] sudo htpasswd -b /etc/squid/users ops harbour-7
[proxy01] sudo sed -i 's|^http_access allow office|auth_param basic program /usr/lib/squid/basic_ncsa_auth /etc/squid/users\nauth_param basic realm Harbourline proxy\nacl known proxy_auth REQUIRED\nhttp_access allow office known|' /etc/squid/squid.conf
[proxy01] sudo squid -k reconfigure
```

### 9. Fetch `http://www.example/` with your name, option `-U ops:PASSWORD`. In the log there is now a name instead of `-`

Without a name, you get the code 407. With `-U`, curl sends name and password to the proxy. The small `-u` would be for the web server.

```
curl -x http://proxy01:3128 -U ops:harbour-7 http://www.example/
```

### 10. Streamfin is allowed at lunch: Monday to Friday, **12:00 to 13:00**. Chatterly stays blocked

An exception from a prohibition stands above the prohibition. This line needs four things at once: office, films, lunch, a name.

```
[proxy01] sudo sed -i '/^http_access deny blocked/d; /^acl blocked/d' /etc/squid/squid.conf
[proxy01] sudo sed -i 's|^http_access allow office known|acl blocked dstdomain "/etc/squid/blocked.txt"\nacl films dstdomain .streamfin.example\nacl lunch time MTWHF 12:00-13:00\nhttp_access allow office films lunch known\nhttp_access deny blocked\n&|' /etc/squid/squid.conf
[proxy01] sudo squid -k reconfigure
```

## The rest of the house

### 11. Whoever leaves out `-x` goes around all of this. On `fw1`, stop web traffic (ports 80 and 443) to the internet from everybody except `proxy01`

All this work is worth nothing if a colleague leaves out `-x`. The firewall must send everybody to the proxy. Servers inside stay reachable.

```
[fw1] sudo nft add rule ip filter forward ip saddr != 10.20.8.8 oifname "eth1" tcp dport { 80, 443 } drop
```

### 12. Nobody wants to type `-x` each time. Set `http_proxy` with your name and password, but reach `web01` **directly**. Test both: first `curl http://www.example/`, then `curl http://web01/`

Programs look for a few variables. Do not forget the exception, otherwise the intranet would see the proxy instead of you.

```
export http_proxy=http://ops:harbour-7@proxy01:3128 https_proxy=http://ops:harbour-7@proxy01:3128 no_proxy=web01,localhost
curl http://www.example/
curl http://web01/
```

### 13. `~/depot.log` is yesterday's log of the proxy in the depot. Who has moved the most **data**?

Nobody reads 400 lines. Let `awk` add up column 5, the bytes, for each name in column 8.

- The columns: 3 client, 5 bytes, 7 address, 8 user.
- `awk '{s[$8]+=$5} END {for (u in s) print s[u], u}' ~/depot.log | sort -n`

**Answer:** `tyler`

### 14. One machine in this log has no user, and calls the same server the whole day and night, always with the same number of bytes. Which **address** does it have?

A person sleeps, has lunch, and reads different pages. A program does not. Look at the lines without a name.

- Column 8 is `-` when nobody has signed in: `awk '$8 == "-"' ~/depot.log | head`.
- Look at the time in column 1: exactly 300 seconds from line to line. The size is always 1184 bytes.

**Answer:** `10.20.9.41`
