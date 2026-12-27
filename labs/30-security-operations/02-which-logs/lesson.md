# Which logs do we have?

A SOC sees nothing with its own eyes. It reads what computers have written down. So before you search for attackers, ask three dull questions: which logs do we get, do they still arrive, and how far back do they go? Many attacks were not missed by a bad analyst. The line was never written, or never sent.

## What you'll learn
- Which log answers which question
- How to notice that a source has gone silent
- Why "0 results" can mean two very different things
- How long to keep logs, what they cost, and what must not be in them

## Where logs come from
| Log | It knows | It does not know |
|---|---|---|
| **Sign-ins of Windows** (domain controller) | Who signed in, from where, good or bad | What the person did afterwards |
| **Process log** of laptops and servers | Every started program, its command, and who started it | What happened inside the program |
| **Linux sign-ins** (`auth.log`) | ssh, sudo | The commands in the session |
| **VPN and cloud sign-ins** | Who came from outside, from which country, with which second factor | |
| **Web server** | Every request with address, page, status, size | What the customer typed in a form |
| **Web proxy** | Which sites the staff opens, how much they send | The content, if it is encrypted |
| **DNS** | Every name that a computer looks up | Whether it really went there |
| **Mail gateway** | Sender, receiver, subject, attachment names | Who read it, who clicked |
| **Firewall** | Addresses, ports, sizes, allowed or blocked | What was in it |
| **EDR** | Strange behaviour on a computer | Devices without a sensor: printers, cranes, cameras |

No log knows everything. A good analyst walks from one to the next: the mail gateway says who got the mail, the proxy says who clicked, the process log says what started, the firewall says how much left.

### In Watchroom
Logs lie in **indexes**, big boxes by subject. Each line also has a **source type**, which says what kind of log it is, and a **host**, the computer that wrote it.

| Index | What is in it |
|---|---|
| `windows` | `win:security` (sign-ins and accounts), `win:sysmon` (started programs) |
| `linux` | `linux:auth`, `linux:syslog` |
| `web` | `nginx:access`, the customer portal |
| `network` | `fw:traffic`, `dns:query`, `proxy:web` |
| `mail`, `vpn`, `app` | mail gateway, sign-ins from home, own programs |

You choose with `index=web` or `sourcetype=win:sysmon`. More about searching comes in lab 4. For this lab, a few examples are enough:

```
index=web status=500                            errors of the web server
user=adm-owen EventID=1                         programs started by adm-owen
index=network answer=NXDOMAIN                   names that do not exist
* | stats earliest(_time) as _time              the oldest line
* | top index                                   which box is the fullest
```

Two numbers appear again and again. In the process log, **EventID 1** means "a program was started". In a web log, a **status** of 500 or more means that the server itself has failed.

## Silent sources
A source that stops is easy to miss, because nothing appears. No line, no alert, no colour. So the SIEM must watch its own sources: when did each one last talk, and how often does it normally talk?

Reasons, from harmless to bad:
- the computer is switched off or was replaced
- the sending program has stopped, often after an update
- the disk is full, or the network is blocked
- the **attacker has switched it off**. This is a known technique. In the ATT&CK list it is called *Impair Defenses*

You cannot see from here which one it is. So call the owner **on the same day**, look at the computer itself, and write down for which hours you are blind.

### Nothing happened, or nobody looked?
A search that finds 0 events has two possible meanings. "There was nothing", or "there is no such log". Before you write "nothing found" into a report, search for something in the same log that must be there, for example any line of that computer on that day. If this finds nothing either, you are blind there.

> The domain controller of Harbourline sends its sign-ins, but not its started programs. A search for programs on dc01 gives 0, today and also on the day of an attack.

## How long, how much, how expensive
**How long?** The security firm Mandiant counts every year how many days attackers were inside before anybody noticed. In its report of 2026, the middle value was 14 days, and some groups stayed for more than a year. A SIEM that keeps seven days cannot show how such an attack began.

- CIS Control 8 asks for at least **90 days**.
- The rules for card payments (PCI DSS) ask for **12 months**, of which the last 3 must be ready at once.
- Logs with names are personal data. So also set an **end**: what is no longer needed is deleted.

Many teams keep new logs in fast storage, and older ones in slow, cheap storage.

**How much?** A SIEM is often paid by the gigabyte. The firewall and the web logs fill it, and the most useful logs are often small ones. So choose **by question**, not by size:

1. Which systems would hurt us most? (money, customers, crane, passwords)
2. Which question must we be able to answer about them on a bad day?
3. Which log answers it, and what does it cost?

Take the cheap answers to the important questions first. Say clearly what stays blind.

## What a good line looks like
Time with zone, who, from where, what, on which object, result:

```
2026-11-18T09:12:04Z portal sign-in user=c.berg src=198.51.100.23 result=failure reason="wrong password"
```

What must **never** stand in a log: passwords, session cookies and keys, full card numbers, and more personal data than needed. Logs are copied to many places and read by many people. Whatever stands in them is easier to steal than from the database.

## Walkthrough
1. Open Watchroom, page Sources. The silent ones stand on top.
2. Click on the computer. The detail shows the last line.
3. In Case Files, open "A computer has gone silent".
4. Open "Which log knows it?". The text says what each log contains.
5. Search for `user=adm-owen EventID=1` in the last 7 days, and look for the time.
6. Read Lily's mail. Search for `index=web status=500` and look for the time.
7. Time range Yesterday, search `index=network answer=NXDOMAIN`.
8. Search `sourcetype=win:sysmon host=dc01`, last 7 days.
9. Time range All time, search `* | stats earliest(_time) as _time`.
10. Search `* | top index`, last 7 days.
11. Read Martin's mail. At the end of the page Sources you find what is not connected yet.
12. In Case Files, open "What must not be in a log?".

## Further reading
- [NIST SP 800-92, Guide to Computer Security Log Management](https://csrc.nist.gov/pubs/sp/800/92/final)
- [Logging Cheat Sheet, OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html): what to write, and what not
- [Best practices for event logging and threat detection, Australian Cyber Security Centre and partners](https://www.cyber.gov.au/resources-business-and-government/maintaining-devices-and-systems/system-hardening-and-administration/system-monitoring/best-practices-event-logging-threat-detection)
- [M-Trends 2026, Mandiant](https://cloud.google.com/blog/topics/threat-intelligence/m-trends-2026): how long attackers stay, with numbers
