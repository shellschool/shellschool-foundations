# Who may knock? Listening services

## What you'll learn
- What it means that a service listens "on an address"
- The difference between 0.0.0.0, 127.0.0.1 and a normal address
- To find the program and the person behind an open port
- To change the listen address of two well-known programs
- Why you look from inside **and** from outside

## Port and address
When a program begins to listen, it tells the operating system two things: the port, and the **address** on which it wants to be reached. This step is called **bind**. Many people think only of the port. But the address decides who can talk to the service at all.

A server often has several addresses: one for each network card, and always 127.0.0.1. `ss -tln` shows what each program has chosen:

| Local Address:Port | Listens for | Who can connect |
|---|---|---|
| `0.0.0.0:5432` | all addresses of this computer | everybody who can reach one of them |
| `127.0.0.1:5432` | only the computer itself | only programs on this computer |
| `10.20.5.30:5432` | only this one address | everybody in, or with a way to, this network |
| `*:80` or `[::]:80` | all, IPv6 and mostly IPv4, too | everybody |

**127.0.0.1**, also called **localhost** or loopback, never leaves the computer. A packet to this address touches no cable. If somebody knocks from outside, the system behaves as if nobody was there, and sends RST: `Connection refused`.

**0.0.0.0** is not a real address here. It means: take everything. It is the setting with which most trouble begins, because it is so convenient. "It works now" often means: it works for the whole world.

## The attack surface
Everything that can be reached from outside is the **attack surface**. Each open service is a program that takes input from strangers. It can have a bug, a weak password, or no password at all. Some of the largest data leaks needed no hacking: databases without a password listened on 0.0.0.0, and search engines for open ports had found them within hours.

So the first question for each service is not "is it secure?", but "**who needs it?**"

| Who needs it | Where it should listen |
|---|---|
| Nobody | Switch it off, and remove it |
| Only programs on the same computer | 127.0.0.1 |
| Certain computers in one network | The address in this network, plus a firewall rule |
| Everybody | 0.0.0.0, updated, logged, and watched |

This is the principle of least privilege, on the level of the network. It works even if somebody makes a mistake in the firewall later. Two walls are better than one.

## From the port to the culprit
You find a port that nobody can explain. Go step by step:

```
$ sudo ss -tlnp                              which program, which PID?
LISTEN 0 128 0.0.0.0:3000 0.0.0.0:* users:(("node",pid=3917,fd=21))
$ ps -o user,pid,lstart,cmd -p 3917          who has started it, when, and how?
$ systemctl status 3917                      does it belong to a service?
```

There are two kinds:

- **It belongs to a service of the system.** Then stop it with `sudo systemctl disable --now NAME`. If you only kill it, systemd starts it again.
- **Somebody has started it by hand**, like a developer who wanted to try something. Talk to the person, then end it with `kill PID`.

If you know neither the program nor the person, do not kill it at once. It may be the trace of a break-in. Write down the PID, the path and the open connections first.

`sudo lsof -i :3000` gives the same answer in another form. `sudo ss -ulnp` does it for UDP.

## Change the address
Every program has its own setting for this. Two examples:

| Program | File | Setting |
|---|---|---|
| Redis | `/etc/redis/redis.conf` | `bind 127.0.0.1 -::1` |
| PostgreSQL | `/etc/postgresql/16/main/postgresql.conf` | `listen_addresses = 'localhost,10.20.5.30'` |
| MySQL, MariaDB | `/etc/mysql/...` | `bind-address = 127.0.0.1` |
| nginx | `/etc/nginx/sites-enabled/...` | `listen 127.0.0.1:8080;` |
| OpenSSH | `/etc/ssh/sshd_config` | `ListenAddress 10.20.5.30` |

`-::1` in the file of Redis is the localhost of IPv6. The minus means: if there is no IPv6, go on without it.

The work has always the same four steps: **change** the file, **restart** the service, **check** with `ss -tln`, and **test** that those who need it can still connect. Most programs open their socket only when they start. Until the restart, nothing changes.

Redis has no password in its usual state. That is why its usual address is 127.0.0.1, and why `protected-mode` refuses strangers. Here, somebody has switched off both.

## Windows
On Windows the question is the same, and the command is `netstat -ano`. The last column is the PID. In the Task Manager, tab Details, you find the program for it. PowerShell can do both at once:

```
Get-NetTCPConnection -State Listen | Select-Object LocalAddress, LocalPort, OwningProcess
```

A normal Windows computer has several open ports: 135 and 445 for file sharing and administration, some high ones above 49664 for services of the system, and 3389 if the remote desktop is switched on.

## Inside and outside
`ss` shows what the computer **wants** to offer. A test from another computer shows what **arrives**. There may be a firewall between them, or a service that is visible in one network and not in another. If the two views differ, find out why. Test from every network that matters: from the office, from the server network, from the internet.

```
$ for p in 22 80 5432 6379; do nc -zv db01 $p; done
```

For a complete test there is the port scanner nmap. It comes in two labs.

## Walkthrough
1. Window db01: `ss -tln`, count the lines with LISTEN
2. The line with 127.0.0.1
3. `nc -zv db01 8712` in your terminal, `nc -zv localhost 8712` in the window db01
4. `echo PING | nc -N db01 6379`
5. db01: `sudo nano /etc/redis/redis.conf`, then `sudo systemctl restart redis-server`
6. db01: `ss -tn`
7. db01: `sudo nano /etc/postgresql/16/main/postgresql.conf`, then `sudo systemctl restart postgresql`
8. db01: `sudo ss -tlnp`, then `ps -o user,pid,cmd -p 3917`
9. db01: `sudo kill 3917`
10. Window pc2: `netstat -ano`
11. `for p in 22 3000 5432 6379 8712 9100; do nc -zv db01 $p; done`

## Further reading
- [ip(7), Linux manual page: special addresses](https://man7.org/linux/man-pages/man7/ip.7.html)
- [Redis security](https://redis.io/docs/latest/operate/oss_and_stack/management/security/)
- [PostgreSQL: connections and authentication](https://www.postgresql.org/docs/16/runtime-config-connection.html)
