# Telnet: a warning from 1969

## What you'll learn
- What Telnet does, and how to use it
- What a stranger on the way sees, letter by letter
- To replace Telnet by SSH without locking anybody out
- To lock away a machine that cannot be changed
- What the program `telnet` is still good for

## What Telnet is
**Telnet** is a terminal over the network. You sit at one computer and type on another. The first document about it dates from 1969, the final standard (RFC 854) from 1983. It uses TCP port **23**.

```
$ telnet gate01
Trying 10.20.4.31...
Connected to gate01.
Escape character is '^]'.
gate01 login: learner
Password:
learner@gate01:~$
```

From the prompt on, every command runs on the other computer. `exit` brings you back. If a session hangs, press **Ctrl+]** and type `quit`. (In this training terminal, Ctrl+C ends it as well.)

When Telnet was invented, a few universities were connected, and people knew each other. Nobody thought of strangers on the line. So Telnet has no encryption, no check of the server, and no protection against changes on the way.

## Every key is a packet
Telnet sends each key at once. If you type `ls`, this travels:

| Packet | From | Content |
|---|---|---|
| 1 | client | `l` |
| 2 | server | `l` |
| 3 | client | `s` |
| 4 | server | `s` |

The second copy is the **echo**. The letter appears on your screen only when it comes back from the server. That is why a far away computer feels slow. For a password, the server sends no echo. It is not on your screen, but it is in the packets, readable for everybody.

In the Packet Viewer, **Analyze > Follow > TCP Stream** puts all the letters in a row. One colour is the client, the other one the server. A name with its echo looks like `ttyylleerr`.

What an attacker can do with it:

- **Read**: names, passwords, commands, answers.
- **Reuse** the password, also at other services where the same person uses it.
- **Change**: somebody in the middle can add commands to a running session.

## The options at the beginning
Telnet had to connect very different machines. So both sides first agree on **options**. Each request starts with the byte 255, **IAC** (interpret as command), then a verb and a number:

| Verb | Meaning |
|---|---|
| `DO` | please use this option |
| `DON'T` | please do not |
| `WILL` | I am going to use it |
| `WON'T` | I am not going to use it |

Typical options are Terminal Type, Terminal Speed, Echo, and Suppress Go Ahead. This little conversation betrays a Telnet server even on an unusual port, and scanners know it.

## Where Telnet still lives
Hardly any new computer offers Telnet. You find it in old switches and routers, printers, cameras, control panels of machines, lifts, heating systems, and in cheap devices for the home.

In **2016**, the malware **Mirai** showed what this means. It searched the internet for open Telnet ports and tried about 60 pairs of names and passwords that were set in the factory, such as admin and admin. Hundreds of thousands of cameras and home routers fell into its hands. Together, they flooded large websites with traffic until these were no longer reachable. The owners noticed nothing. Mirai also closed the door behind itself, so that no other malware could follow.

Finding it at your own place is easy:

```
$ nmap -p 23 --open 10.20.4.0/24
```

Scan only networks for which you have permission.

## The replacement
SSH does the same job, on port 22:

| | Telnet | SSH |
|---|---|---|
| Encryption | none | everything |
| Proof of the server | none | host key |
| Login | password, readable | password or key pair, protected |
| Port | 23 | 22 |

Steps: check that SSH works, tell the users, change scripts, watch the log, then switch Telnet off. "Telnet over TLS" exists as well (port 992), but you will rarely meet it.

## Who still uses it
On Ubuntu, logins stand in `/var/log/auth.log`. A Telnet login appears with the program name `login`:

```
$ sudo grep FAILED /var/log/auth.log
```

People log in once in the morning. Programs that guess try again every few seconds, often with names that do not exist here (`FOR 'UNKNOWN'`). If the attempts come from **inside** your own network, a device there is probably infected.

## Switching Telnet off
The Telnet server does not run all the time. A service called **inetd** listens and starts it when somebody comes. The list is `/etc/inetd.conf`:

```
telnet  stream  tcp  nowait  root  /usr/sbin/telnetd  telnetd
```

| Way | Command |
|---|---|
| only Telnet | put `#` in front of the line, `sudo systemctl restart inetutils-inetd` |
| all of inetd | `sudo systemctl disable --now inetutils-inetd` |
| for good | `sudo apt remove inetutils-telnetd` |

Afterwards look from outside: `nmap -p 23 gate01` must say closed.

## Machines that cannot learn
Some devices know nothing but Telnet and will never get an update. A new crane costs more than a new password. Then the rule is: **do not let anybody get near it.**

1. Put the device into a network of its own.
2. In front of it stands a computer that you do control. It is called a **jump host**. People log in there with SSH, and only from there they go on with Telnet.
3. The jump host must not pass packets on by itself. On Linux this is the setting `net.ipv4.ip_forward`: 1 passes on, 0 does not.
4. Change the factory password if the device has one.

| Command | Effect |
|---|---|
| `sysctl net.ipv4.ip_forward` | show |
| `sudo sysctl -w net.ipv4.ip_forward=0` | change until the next restart |
| a file in `/etc/sysctl.d/`, then `sudo sysctl --system` | change for good |

## Telnet as a test tool
The **client** can connect to any port. For protocols that consist of text, that is a quick test:

```
$ telnet mail01 25
220 mail01.harbourline.lab ESMTP Postfix (Ubuntu)
QUIT
```

| Answer | Meaning |
|---|---|
| `Connected` | the port is open |
| `Connection refused` | the host is there, the port is closed |
| nothing for a long time | probably a firewall |

`nc` does the same and is better suited for scripts.

## Walkthrough
1. `nmap -p 23 --open 10.20.4.0/24 10.20.9.0/24`, and count computers, not addresses
2. `telnet gate01`
3. `cat opening-hours.txt`, then `exit`
4. Packet Viewer: open `gate.pcap`, follow the TCP stream
5. Read the line after `Password:`
6. Compare the column Source of two packets with the same letter
7. Click the first Telnet packet and open the part Telnet
8. `telnet crane01`, `status`, `exit`
9. `ssh gate01`
10. `sudo grep FAILED /var/log/auth.log` on gate01
11. Switch off `inetutils-inetd`
12. Set `ip_forward` to 0 in the file, then `sudo sysctl --system`
13. `ssh gate01`, and there `telnet crane01`
14. `telnet mail01 25`

## Further reading
- [RFC 854: Telnet Protocol Specification](https://www.rfc-editor.org/rfc/rfc854)
- [RFC 15: Network Subsystem for Time Sharing Hosts, 1969](https://www.rfc-editor.org/rfc/rfc15)
- [Understanding the Mirai Botnet, USENIX Security 2017](https://www.usenix.org/conference/usenixsecurity17/technical-sessions/presentation/antonakakis)
