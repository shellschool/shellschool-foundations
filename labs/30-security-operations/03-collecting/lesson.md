# The way of a log line

A line in a SIEM has travelled. A program wrote it, something carried it, something cut it into fields, and something decided which time it belongs to. At each of these four places it can get lost or become wrong. In this lab you follow the way from one end to the other.

## What you'll learn
- What syslog is, and what the number at the beginning means
- How to connect a Linux server to a SIEM
- When you need an agent
- How a plain line becomes fields
- Why time is the most common mistake of all

## Syslog
**Syslog** is the old and simple way in which Unix computers, firewalls, switches and printers pass on messages. A message has:

- a **facility**: from which area does it come?
- a **severity**: how bad is it?
- a time, the name of the computer, the name of the program, and the text

| Number | Facility | | Number | Severity |
|---|---|---|---|---|
| 0 | kern | | 0 | emerg, unusable |
| 1 | user | | 1 | alert |
| 2 | mail | | 2 | crit |
| 3 | daemon | | 3 | err |
| 4 | auth | | 4 | warning |
| 9 | cron | | 5 | notice |
| 10 | authpriv | | 6 | info |
| 16 to 23 | local0 to local7, free for you | | 7 | debug |

### The PRI number
On the wire, both become one number in angle brackets, the **PRI**:

```
PRI = facility x 8 + severity          authpriv.notice  =  10 x 8 + 5  =  <85>
```

Backwards: divide by 8. The whole number is the facility, the rest is the severity. `<85>`: 85 / 8 = 10, rest 5.

```
<85>Nov 18 09:12:04 quay01 sudo: ops : TTY=pts/0 ; PWD=/home/ops ; USER=root ; COMMAND=/usr/bin/apt update
<85>1 2026-11-18T09:12:04.003Z quay01 sudo - - - ops : TTY=pts/0 ; PWD=/home/ops ; USER=root ; COMMAND=/usr/bin/apt update
```

The first line is the old form (RFC 3164): no year, no time zone. The second one is the new form (RFC 5424). You will meet the old one for many more years.

### Files on the computer
On Ubuntu and Debian, the service **rsyslog** receives the messages and writes them into files: `/var/log/auth.log` for sign-ins, `/var/log/syslog` for almost everything else. With **logger** you write a line of your own. It is the best test there is:

```
logger -p auth.notice "Watch House: test from quay01"
tail -1 /var/log/auth.log
```

## Sending
rsyslog can also pass everything on. One line in a file in `/etc/rsyslog.d/` is enough:

```
*.*    @@siem01.harbourline.lab:514
```

- `*.*` means: every facility, every severity. `auth,authpriv.*` would send only sign-ins.
- **One** `@` means UDP, **two** `@@` mean TCP.
- The usual port is 514. With encryption (TLS) it is 6514.

You need the rights of root for this file. A normal `sudo echo ... > file` does not work, because the arrow belongs to your shell, not to sudo. Use `tee`:

```
echo '*.* @@siem01.harbourline.lab:514' | sudo tee /etc/rsyslog.d/60-watchroom.conf
sudo rsyslogd -N1                      check the settings
sudo systemctl restart rsyslog         read them
```

**UDP or TCP?** With UDP a line is sent and forgotten. If the network is busy, it is gone, and nobody notices. TCP notices. Neither of them is encrypted: on the way, everybody could read or change the lines. In a real network use TLS.

### Agents
Syslog is not enough for everything. Windows does not speak it, and many programs write only into a file. For these there are **agents**: small programs that you install on each computer. They read files and event logs, keep lines when the network is down, encrypt, and can be managed from one place. The price: one more program on every computer that needs updates and rights.

| Way | For what |
|---|---|
| Syslog | Linux, firewalls, switches, printers |
| Agent | Windows, Linux with many files, laptops outside of the office |
| Asking an interface (API) | Cloud services: the SIEM fetches the lines every few minutes |

A **collector** often stands in between: all send to it, and it sorts, filters and passes on. An attacker who takes over a computer can delete the files there. The copy in the SIEM stays.

## From a line to fields
```
18/11/2026 09:10:16|WRN|south|job 9630 slow answer after 5s
```

You can read this. For the SIEM it is only text. It cannot count warnings per depot, because it does not know what a depot is. A **parser** cuts the line into **fields**. Usually it is a regular expression with **named groups**: `(?<name>pattern)` means "what fits here gets this name".

```
user (?<user>\w+) from (?<src>[\d.]+)
```

| Piece | Fits |
|---|---|
| `\w+` | one word: letters, digits, underscore |
| `\d+` | digits |
| `[^\|]+` | everything up to the next bar |
| `\|` | a real bar. Without the backslash it means "or" |
| `.*` | the rest |

Regular expressions have their own labs in module 27. The rule for parsers: **every** line must fit, also the ugly ones. Lines that do not fit vanish from all searches that use the fields, and no error tells you so. Watchroom shows how many fit.

### The same thing, the same name
One product writes `src`, one `client_ip`, one `IpAddress`. **Normalising** means giving the same name to the same thing. Then one search finds an address in all logs. In Watchroom: `user`, `src` (where from), `dest` (where to), `action` (success, failure, allowed, blocked). Other SIEMs have other lists, for example the Elastic Common Schema, with `source.ip` and `user.name`.

## Time
An attack is a story, and a story needs an order. With wrong times, the effect comes before the cause.

- **Zone missing.** A computer in Boston writes `17:47` and means its own time. The SIEM believes that it is UTC and puts the line five hours too early.
- **Order of day and month.** `03/04/2026`: March or April?
- **Clock wrong.** Without a time server (NTP) every clock drifts away.
- **Summer time.** Twice a year, local time jumps by one hour. UTC never does.

The rule: write **UTC**, with the zone, year first: `2026-11-18T09:12:04Z`. If a device cannot do that, tell the SIEM in which zone it lives.

Boston in winter is UTC-5. So 17:47 there is 22:47 UTC. You can check it: `date -u -d '2026-11-17 17:47 -0500'`.

How do you notice it? In the list of sources, the last line of such a device is always the same number of hours old, although new lines come all the time. If its zone lies in the east, its lines come from the future.

## Walkthrough
1. `grep -l 'Failed password' /var/log/*.log` shows the names of the files.
2. Use `logger -p auth.notice "..."`.
3. Multiply the facility by 8 and add the severity.
4. Divide by 8. The rest is the severity.
5. Write the line with `echo ... | sudo tee /etc/rsyslog.d/60-watchroom.conf`.
6. `sudo rsyslogd -N1`, then `sudo systemctl restart rsyslog`.
7. Use `logger` once more.
8. In Watchroom, page Search: `host=quay01`.
9. Sources, "Parser...". Write a pattern with groups. The table below shows at once what fits.
10. Search `sourcetype=shipsync:app level=WRN | top depot`, last 7 days.
11. Click on `depot-east` in Sources.
12. In the detail, choose the time zone.
13. Search `host=depot-east user=judy`. The column on the left shows UTC now.

## Further reading
- [RFC 5424, The Syslog Protocol](https://www.rfc-editor.org/rfc/rfc5424)
- [rsyslog documentation](https://www.rsyslog.com/doc/)
- [Elastic Common Schema](https://www.elastic.co/guide/en/ecs/current/index.html): one well-known list of field names
