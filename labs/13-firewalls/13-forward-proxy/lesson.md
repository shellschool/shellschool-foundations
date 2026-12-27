# Forward proxies

## What you'll learn
- What a proxy does, and in whose name
- What it sees with http, and what is left with https
- To write access rules for Squid
- To ask for names, and to block domains without holes
- To close the way around the proxy, and to read its log

## A friend who goes shopping for you
A **proxy** is a program that fetches something for somebody else. You do not ask the web server. You ask the proxy, the proxy asks the web server, and brings you the answer.

```
pc1  --- "GET http://www.example/" --->  proxy01  --- "GET /" --->  www.example
10.20.4.21                               10.20.8.8
```

For the web server, the visitor is the proxy. This kind is called a **forward proxy**: it stands on the side of the people who ask. The other kind, the **reverse proxy**, stands in front of a server. That is the next lab.

What is it good for?

- **Control**: who may go where?
- **A list**: who has been where, and when?
- **Speed**: a page that many people want is fetched once and kept (**cache**). With https, this has become rare.
- **Protection**: no computer of the office talks to the internet directly.

**Squid** is the best-known free proxy. It listens on port **3128**. To try it:

```
curl -x http://proxy01:3128 http://www.example/
```

## What it sees
With **http**, everything: the whole address, the page, forms, passwords.

With **https**, the browser asks for a tunnel, with the method **CONNECT**:

```
CONNECT bank.example:443 HTTP/1.1
```

The proxy opens a connection to this server and passes on the bytes. It sees the name, the port, the time and the amount. It does not see the path and the page. For more, it would have to open the encryption, as in lab 9.

CONNECT carries anything, not only https. A colleague can build an SSH tunnel to his home through it, and malware can do the same. So allow CONNECT only to port 443, and look at long tunnels in the log.

## Access rules
In `/etc/squid/squid.conf`, two words do most of the work. **acl** gives a name to a list. **http_access** uses it.

```
acl office src 10.20.4.0/24
acl blocked dstdomain "/etc/squid/blocked.txt"

http_access deny blocked
http_access allow office
http_access deny all
```

| Type of acl | Compares |
|---|---|
| `src` | the address of the client |
| `dstdomain` | the name of the server. `.x.example` with a dot means x.example **and** everything below it. Write only the form with the dot. Both forms in one list are an error, and Squid does not start |
| `port` | the port of the server |
| `method` | GET, POST, CONNECT |
| `time` | days and hours: `MTWHF 08:00-17:00`. H is Thursday, S is Sunday, A is Saturday |
| `proxy_auth` | the name of the user |
| `url_regex` | a pattern in the whole address. Easy to get wrong |

Three rules to remember:

1. The lines are read **from top to bottom**, and the first one that fits decides.
2. Several lists in **one line** mean AND. `!` in front of a name means NOT.
3. Several values in one list mean OR.

If no line fits, Squid does the opposite of the last line. So always end with `http_access deny all`, and you need not think about it.

Check the file before you load it. A mistake would stop the proxy for the whole company:

```
sudo squid -k parse
sudo squid -k reconfigure
```

## Names instead of addresses
```
auth_param basic program /usr/lib/squid/basic_ncsa_auth /etc/squid/users
auth_param basic realm Harbourline proxy
acl known proxy_auth REQUIRED
http_access allow office known
```

The file with the users is made with `htpasswd`. It stores only hashes of the passwords. Without a name, the proxy answers with **407 Proxy Authentication Required**, and the browser opens a window.

With "basic", the password travels to the proxy almost in clear text. In a company with a domain, people use Kerberos instead, and nobody has to type anything.

The `auth_param` lines must stand above the `acl` that uses them.

## No way around
A proxy sees only those who ask it. As long as the firewall lets everybody out, the direct way is open. So the firewall allows web traffic only from the proxy.

The programs must know about the proxy. In a company, a central setting tells the browsers. On the command line, variables do it:

```
export http_proxy=http://ops:PASSWORD@proxy01:3128
export https_proxy=http://ops:PASSWORD@proxy01:3128
export no_proxy=web01,localhost
```

`no_proxy` is the list of servers that you reach directly.

## Reading access.log
```
1794989646.504  212 10.20.4.21 TCP_MISS/200 5120 GET http://www.example/ paige HIER_DIRECT/198.51.100.10 text/html
```

| Column | Meaning |
|---|---|
| 1 | time in seconds since 1970. `date -d @1794989646` translates it |
| 2 | duration in milliseconds |
| 3 | client |
| 4 | result and HTTP code: `TCP_MISS` fetched, `TCP_MEM_HIT` from the cache, `TCP_TUNNEL` a tunnel, `TCP_DENIED` forbidden |
| 5 | bytes |
| 6, 7 | method and address |
| 8 | user, or `-` |
| 9 | where the answer came from |

With `awk`, you count and add up:

```
awk '{s[$8] += $5} END {for (u in s) print s[u], u}' access.log | sort -n
awk '{n[$3 " " $7]++} END {for (k in n) print n[k], k}' access.log | sort -n
```

People take breaks, and pages have different sizes. A program that calls home does it at fixed times and with equal sizes, also at night. This is called **beaconing**, and it is one of the best signs of malware in a proxy log.

## Walkthrough
1. `curl -x http://proxy01:3128 http://www.example/`: Access Denied.
2. On `proxy01`: `sudo tail -n 1 /var/log/squid/access.log`: `TCP_DENIED/403`.
3. Above `http_access deny all`: `acl office src 10.20.4.0/24` and `http_access allow office`. Then `sudo squid -k reconfigure`.
4. Through the proxy you come from `10.20.8.8`.
5. `/etc/squid/blocked.txt` with `.streamfin.example` and `.chatterly.example`, an acl `dstdomain`, and `http_access deny blocked` above the allow.
6. The method is `CONNECT`.
7. Take the `#` away in front of `http_access deny CONNECT !SSL_ports`.
8. `sudo htpasswd -b /etc/squid/users ops PASSWORD`, the `auth_param` lines, `acl known proxy_auth REQUIRED`, and `http_access allow office known`.
9. `curl -x http://proxy01:3128 -U ops:PASSWORD http://www.example/`.
10. `acl films dstdomain .streamfin.example`, `acl lunch time MTWHF 12:00-13:00`, and above the deny: `http_access allow office films lunch known`.
11. On `fw1`: `sudo nft add rule ip filter forward ip saddr != 10.20.8.8 oifname "eth1" tcp dport { 80, 443 } drop`.
12. `export http_proxy=http://ops:PASSWORD@proxy01:3128 no_proxy=web01`.
13. Add up column 5 for each user: `tyler`.
14. Lines with `-` as the user: `10.20.9.41`.

## Further reading
- [Squid: Access Controls](https://wiki.squid-cache.org/SquidFaq/SquidAcl)
- [Squid: Configuration reference, acl](http://www.squid-cache.org/Doc/config/acl/)
- [RFC 9110, section 9.3.6: CONNECT](https://www.rfc-editor.org/rfc/rfc9110#section-9.3.6)
- [MITRE ATT&CK T1071.001: Web Protocols](https://attack.mitre.org/techniques/T1071/001/)
