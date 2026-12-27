# What is a port?

## What you'll learn
- Why an IP address alone is not enough
- What the numbers from 0 to 65535 mean, and who gives them out
- The ports that everybody in security knows by heart
- How to look up a port on Linux, and how to knock at one
- Why the number tells you what to expect, but not what is there

## One address, many programs
In the last module, a packet found its way from one computer to another. But a computer runs many programs at the same time. A server may offer web pages, remote logins and a database, all with the same IP address. Who gets the packet?

Think of an apartment house. The IP address is the street and the house number. The **port** is the number on the door inside. The postman needs both.

A port is a number of 16 bits, so it goes from **0 to 65535**. It is no plug and no cable, although switches have "ports", too. That is another thing with the same name. This port exists only as a number in the header of **TCP** and **UDP**, the two protocols on layer 4:

| Layer | Question | Answer |
|---|---|---|
| 3, IP | Which computer? | IP address, 10.20.4.20 |
| 4, TCP or UDP | Which program on it? | Port, 80 |
| 7, application | What do you want? | GET /plans/ |

A program that offers something **listens** on a port. It tells the operating system: give me everything that arrives for port 80. Such a program is called a **service**. The program that connects is the **client**.

You write a port behind the address, with a colon: `10.20.4.20:8080`. If you leave it out, your program takes the usual one. A browser takes 80 for `http://` and 443 for `https://`. So `http://web01/` and `http://web01:80/` are the same, but `http://web01:8080/` is another door with another program behind it.

## Three ranges
The numbers are managed by **IANA**, the office that also manages the IP addresses of the world. It has divided them into three ranges:

| Range | Name | For |
|---|---|---|
| **0 to 1023** | Well-known ports (system ports) | Services that everybody uses: web, mail, names |
| **1024 to 49151** | Registered ports (user ports) | Programs of companies and projects. They ask IANA for a number |
| **49152 to 65535** | Dynamic ports (private, ephemeral) | Never registered. For the short life of a connection |

Three things that surprise beginners:

- **Ports below 1024 are protected.** On Linux, only root (or a program with a special right) may listen on them. The idea is from the time when many people shared one computer: nobody should be able to put up a false web server on port 80. On Windows, this rule does not exist.
- **The client needs a port, too.** Otherwise the answer would not find the way back to the right browser tab. Your system picks a free one. IANA says 49152 to 65535, and Windows follows that. Linux normally uses **32768 to 60999**.
- **Port 0** is reserved. When a program asks for port 0, it means "give me any free one".

`sysctl net.ipv4.ip_local_port_range` shows which range your Linux uses.

## The numbers to know
You do not need all of them. But these come up every day, in logs, firewalls and exams. The **Port Trainer** on the desktop helps you to learn them.

| Port | With | Service | What for |
|---|---|---|---|
| 21 | TCP | FTP | File transfer, not encrypted |
| **22** | TCP | SSH | Remote shell, encrypted |
| 23 | TCP | Telnet | Remote shell, not encrypted. Should be gone |
| **25** | TCP | SMTP | Mail between servers |
| **53** | UDP, TCP | DNS | Names to addresses |
| 67, 68 | UDP | DHCP | Gives out addresses: server 67, client 68 |
| **80** | TCP | HTTP | Web |
| 110, 995 | TCP | POP3, POP3S | Fetch mail, without and with encryption |
| 123 | UDP | NTP | Time |
| 143, 993 | TCP | IMAP, IMAPS | Read mail on the server, without and with encryption |
| 161 | UDP | SNMP | Watch devices |
| 389, 636 | TCP | LDAP, LDAPS | Directory of users |
| **443** | TCP, UDP | HTTPS | Web, encrypted. UDP is HTTP/3 |
| 445 | TCP | SMB | Shared folders of Windows |
| 3306 | TCP | MySQL | Database |
| **3389** | TCP | RDP | Remote desktop of Windows |
| 5432 | TCP | PostgreSQL | Database |
| 8080 | TCP | HTTP, second choice | Test servers and proxies |

A pattern helps: many old protocols have an encrypted brother with another number. 80 and 443, 143 and 993, 389 and 636.

## The list on your computer
Linux keeps names and numbers in the file `/etc/services`. Programs such as `nc`, `ss` and `tcpdump` use it to print `http` instead of 80. You can search it yourself:

```
$ getent services https
https                 443/tcp
$ getent services 3306
mysql                 3306/tcp
$ grep -w 53 /etc/services
```

The file is only a phone book. A line in it does not mean that the program runs here. The complete list of the world is on the website of IANA.

## TCP and UDP count separately
TCP and UDP are two different protocols, and each has its own 65536 ports. TCP port 5000 and UDP port 5000 are two doors in two different houses. Two different programs can wait there. So always say both: **53/udp**, **443/tcp**. A firewall rule for one does nothing for the other.

In this lab you knock with `nc`. It is the simplest tool of all: it opens a connection and gives you what arrives. A whole lab is about it later.

```
$ nc -zv web01 80                 is TCP port 80 open? (-z: only test, -v: tell me)
$ nc -zv gate01 2200-2230         one port after the other
$ echo hello | nc web01 5000      send a line with TCP
$ echo hello | nc -u -w 1 web01 5000   with UDP. -w 1: wait one second
```

Knock only at computers that are yours, or that you were asked to test. The lab about port scans explains why.

## A number is not a promise
The number is a habit, not a law. Any program can listen on any port. SSH on port 2222 works well, if you tell your client: `ssh -p 2222`. A web server can live on 22. That matters for security in three ways:

- **You must ask to know.** Port 443 open means: something waits there. What it is, you see only when you talk to it.
- **Attackers use familiar numbers.** Malware often talks to its server on port 443, because every firewall lets that out.
- **Moving a service hides it only a little.** SSH on another port gets far fewer login attempts from robots, and the logs are quieter. But whoever looks at all ports finds it in seconds. It is tidiness, not protection.

When you talk to the wrong door, the messages look strange. `curl http://web01:22/` says `Received HTTP/0.9 when not allowed`: curl expected a web server, and got the greeting of SSH.

## Walkthrough
1. `curl http://web01/`, then `curl http://web01:8080/`: one address, two programs
2. `curl -v http://web01/` shows the port that curl adds
3. `getent services imaps`
4. `getent services 3389`
5. 16 bits: `echo $((2**16 - 1))`
6. `nc -l 80` without sudo
7. `sysctl net.ipv4.ip_local_port_range`
8. Port Trainer, kind "Which range?"
9. `nc -zv gate01 2200-2230`
10. `echo hello | nc web01 5000`, then with `nc -u -w 1`
11. `curl http://web01:22/`
12. Port Trainer, the kinds with service names
13. `nano ~/doors.txt`: POP3 is 110, 143 is IMAP

## Further reading
- [Service Name and Transport Protocol Port Number Registry, IANA](https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.xhtml)
- [RFC 6335: Procedures for the port number registry](https://www.rfc-editor.org/rfc/rfc6335)
- [services(5), Linux manual page](https://man7.org/linux/man-pages/man5/services.5.html)
