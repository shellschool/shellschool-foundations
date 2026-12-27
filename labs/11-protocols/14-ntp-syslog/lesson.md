# NTP and syslog: the right time, in one place

## What you'll learn
- Why a wrong clock can spoil a whole investigation
- To read and repair the time service of a Linux server
- How one finds a time server that lies
- To send log messages to a central computer, with UDP, TCP and TLS
- What a log server must be protected against

## Why the time matters
After an attack you lay the logs of several computers side by side: firewall, web server, mail server. Only if all clocks agree, the order is right. If one clock is seven minutes slow, the thief seems to come after the theft.

If you know the difference, you can calculate: a **slow** clock shows too early times, so add. Write down the difference before you repair the clock. It is a part of the evidence.

```
$ date -d '2026-11-18 02:11:40 437 seconds' +%T
```

A right clock is needed for other things as well: certificates have a beginning and an end, Kerberos accepts five minutes of difference at most, and one-time codes change every 30 seconds.

In logs of several countries, use **UTC**, or write the time zone.

## chrony, the time service
**NTP** (Network Time Protocol) asks a time server over **UDP port 123**. The client measures how long question and answer have travelled, and so it gets the time right to a few milliseconds.

On Linux, the program is often **chrony** (`chronyd`), or the simple `systemd-timesyncd`. The file is `/etc/chrony/chrony.conf`:

| Line | Meaning |
|---|---|
| `server ntp1 iburst` | ask this server, with a quick start |
| `pool ntp.ubuntu.com iburst maxsources 4` | ask up to four computers behind this name |
| `makestep 1 3` | in the first 3 measurements the clock may jump, if it is more than 1 second off. Later it is only turned slowly |
| `allow 10.20.4.0/24` | answer these clients. Without this line, chrony is only a client |

| Command | Shows |
|---|---|
| `chronyc tracking` | is the clock right, and whom does it follow? |
| `chronyc sources` | all servers, with their state |
| `sudo chronyc makestep` | set the clock right at once |

## Several sources
```
MS Name/IP address   Stratum Poll Reach LastRx Last sample
^* ntp1                    2   6     7     11     +0ns[   +0ns] +/-   42us
^+ ntp2                    2   6     7     11   +500ns[ +500ns] +/-   42us
^x ntp3                    2   6     7     11    +312s[  +312s] +/-   43us
```

| Sign | Meaning |
|---|---|
| `*` | the source that the clock follows |
| `+` | good, is used as well |
| `-` | not used, others are better |
| `?` | no answer |
| `x` | **falseticker**: contradicts the majority |

With one source you believe everything. With two that differ you do not know who is right. With three, one liar can be found. Four are recommended, so that one may fail.

The **stratum** counts the steps to a reference clock:

| Stratum | Is |
|---|---|
| 0 | the atomic clock, or a GPS receiver |
| 1 | the computer directly beside it |
| 2, 3 ... | everybody who asks one step above |
| 16 | not synchronised |

Classic NTP has no proof of who is answering. Somebody on the way could push your clock, for example to make old certificates valid again. **NTS** (Network Time Security, RFC 8915) adds this proof. In chrony it is the word `nts` behind the server.

NTP servers were also misused to flood others: a small question with a forged sender, a large answer. So a server should answer only its own network.

## The syslog protocol
**Syslog** began in the 1980s with the mail program Sendmail. Today nearly every device speaks it: Linux, routers, firewalls, printers. Each message has a **facility** and a **level**:

| Level | Name | Meaning |
|---|---|---|
| 0 | emergency | nothing works any more |
| 1 | alert | act at once |
| 2 | critical | |
| 3 | error | |
| 4 | warning | |
| 5 | notice | normal, but worth knowing |
| 6 | info | |
| 7 | debug | only for searching mistakes |

Facilities are, for example, `kern`, `auth`, `mail`, `cron`, `daemon`, and `local0` to `local7`. In the packet, both stand in one number: facility times 8 plus level. `auth.warning` is 4 x 8 + 4 = 36.

| Transport | Port | Loses messages | Readable |
|---|---|---|---|
| UDP | 514 | yes, silently | yes |
| TCP | 514, by habit | seldom | yes |
| TLS | 6514 | seldom | no |

## rsyslog, sender and collector
On Ubuntu, **rsyslog** does both. The **collector** loads a module and opens a port, in `/etc/rsyslog.conf`:

```
module(load="imtcp")
input(type="imtcp" port="514")
```

The **sender** gets a rule, best in a file of its own in `/etc/rsyslog.d/`:

```
*.*       @log01:514      # UDP
*.*       @@log01:514     # TCP
auth.*    @@log01:514     # only facility auth
```

| Command | Does |
|---|---|
| `sudo rsyslogd -N1` | checks the configuration |
| `sudo systemctl restart rsyslog` | reads it again |
| `logger hello` | writes a message into the log |
| `logger -n log01 -T -P 514 hello` | sends it directly to another computer |

## What is missing
Plain syslog has no login. Everybody who reaches the port can write, under any name. And everybody on the way can read: user names, addresses, sometimes passwords that somebody has typed into the wrong field.

## Syslog with TLS
Collector:

```
module(load="imtcp" StreamDriver.Name="gtls" StreamDriver.Mode="1" StreamDriver.AuthMode="anon")
input(type="imtcp" port="6514")
```

In front of this, a `global(...)` part names the certificate and the key. A module can be loaded **only once**. So the plain lines with `imtcp` in `/etc/rsyslog.conf` must go. Otherwise rsyslog complains `module 'imtcp' already in this config`, starts all the same, and speaks plain text on both ports. `sudo rsyslogd -N1` shows such messages before the restart.

Sender:

```
global(DefaultNetstreamDriverCAFile="/etc/ssl/certs/harbourline-ca.pem")
*.* action(type="omfwd" target="log01" port="6514" protocol="tcp"
    StreamDriver="gtls" StreamDriverMode="1"
    StreamDriverAuthMode="x509/name" StreamDriverPermittedPeers="log01.harbourline.lab")
```

The sender checks the certificate of the log server. If the senders should also prove who they are, each of them gets a certificate as well, and the server demands it (`x509/name` on both sides).

A good log server:

- does nothing else, and has its own passwords,
- accepts messages, but nobody can delete them over the network,
- has enough disk space and a rule how long logs are kept,
- raises an alarm when a computer has not reported for a while.

## Walkthrough
1. `date`, here and on web01
2. On web01: `chronyc tracking`
3. `cat night/web01.log`, then add the difference
4. On web01: three servers in `/etc/chrony/chrony.conf`, restart chrony
5. On web01: `chronyc sources`
6. On web01: `chronyc tracking`
7. Packet Viewer: `syslog.pcap`, open the message
8. On log01: switch on `imtcp`, restart rsyslog
9. On web01: the rule in `90-forward.conf`, restart rsyslog, `logger hello`
10. `logger -n log01 -T -P 514 ...` from your computer
11. On log01: `#` in front of the two `imtcp` lines, rename `50-tls.conf.off`, restart rsyslog
12. On web01: the same, delete the old rule, restart, `logger`

## Further reading
- [RFC 5905: Network Time Protocol Version 4](https://www.rfc-editor.org/rfc/rfc5905)
- [chrony: Frequently asked questions](https://chrony-project.org/faq.html)
- [RFC 5424: The Syslog Protocol](https://www.rfc-editor.org/rfc/rfc5424)
- [NIST SP 800-92: Guide to Computer Security Log Management](https://csrc.nist.gov/pubs/sp/800/92/final)
