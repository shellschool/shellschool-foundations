# SNMP: every device tells its story

## What you'll learn
- What monitoring programs ask, and how devices answer
- To read values with `snmpget` and whole branches with `snmpwalk`
- Why `public` and `private` are the first things that an attacker tries
- What versions 1 and 2c do not protect
- To set up a user for version 3, and to close the old way

## What SNMP is
A company has hundreds of devices: switches, routers, printers, power supplies, servers. **SNMP** (Simple Network Management Protocol) is the common language in which they report about themselves.

| Role | Name | Port |
|---|---|---|
| the device that answers | **agent** | UDP 161 |
| the program that asks | **manager** | receives traps on UDP 162 |

| Action | Meaning |
|---|---|
| `get` | tell me this value |
| `getnext`, `getbulk` | and the next ones, used by `snmpwalk` |
| `set` | change this value |
| `trap` | the device reports something by itself |

Because of UDP, a missing answer can have many reasons: wrong password, forbidden address, a firewall, or no SNMP. With `-sU`, nmap sends a real SNMP question to this port. If something answers, it says `open`. If nothing comes back, it says `open|filtered`, because it cannot know the reason.

## Numbers for everything
Every value has an **OID** (object identifier), a path of numbers in a big tree. A **MIB** is a text file that gives names to the numbers.

| OID | Name | Content |
|---|---|---|
| `1.3.6.1.2.1.1.1.0` | sysDescr | model, system, version |
| `1.3.6.1.2.1.1.3.0` | sysUpTime | time since the start |
| `1.3.6.1.2.1.1.4.0` | sysContact | who is responsible |
| `1.3.6.1.2.1.1.5.0` | sysName | name |
| `1.3.6.1.2.1.1.6.0` | sysLocation | where it stands |
| `1.3.6.1.2.1.2.2.1` | ifTable | network cards and their counters |
| `1.3.6.1.2.1.4.20` | ipAddrTable | addresses |
| `1.3.6.1.2.1.25.4.2.1` | hrSWRunTable | running programs. `.2` is the name, `.5` the options |
| `1.3.6.1.4.1` | enterprises | branches of the manufacturers |

A single value ends with `.0`.

```
$ snmpget -v2c -c public printer1 1.3.6.1.2.1.1.1.0
iso.3.6.1.2.1.1.1.0 = STRING: "PRINTWELL LaserLine 440, firmware 3.2"
```

On Ubuntu, the names are missing at first because of the licences of the MIB files (`Unknown Object Identifier`). With the package `snmp-mibs-downloader` you can also write `sysDescr.0`.

## A password for everybody
Versions 1 and 2c know only the **community string**. It is a word that stands **readable in every packet**. The factory settings have been the same for thirty years:

| Community | Usually allows |
|---|---|
| `public` | reading |
| `private` | reading and writing |

Every scanner tries them, then a list of a few hundred other words. And who can record the traffic of the monitoring does not have to guess at all.

## Too much information
With read access alone, an attacker learns:

- model and version, and so which known holes fit,
- all network cards and addresses, and from many devices together the plan of the network,
- on servers: open ports, installed programs, and the command lines of running programs, sometimes with passwords in them.

So a password never belongs on a command line. Put it into a file that only the program can read.

## Reading and writing
```
$ snmpset -v2c -c private printer1 1.3.6.1.2.1.43.16.5.1.2.1.1 s 'Ready'
```

The letter is the type: `s` text, `i` number, `a` address. On a printer this changes the display. On a router it can mean: switch off a card, or load a different configuration. Hardly any company needs write access through SNMP. Switch it off.

SNMP is also misused to flood others. A tiny question with a forged sender causes a large answer to the victim. So UDP port 161 must not be reachable from the internet.

## The configuration of snmpd
On Linux, the agent is `snmpd`, with the file `/etc/snmp/snmpd.conf`:

| Line | Meaning |
|---|---|
| `agentaddress udp:161` | listen on all addresses. `127.0.0.1` would be only the computer itself |
| `rocommunity WORD` | reading, for everybody |
| `rocommunity WORD 10.20.4.12` | reading, only from this address |
| `rocommunity WORD 10.20.4.0/24 .1.3.6.1.2.1.1` | only this branch |
| `rwcommunity WORD` | reading and writing |
| `rouser NAME authPriv` | a user of version 3, with encryption at least |

An address behind the community helps against curious people, but the sender of a UDP packet can be forged. For `set`, that is enough to do damage, because nobody needs the answer.

## Version 3
SNMPv3 has users with two passwords:

| Level | Proof of the user | Encryption |
|---|---|---|
| `noAuthNoPriv` | no | no |
| `authNoPriv` | yes | no |
| `authPriv` | yes | yes |

Setting it up:

```
$ sudo systemctl stop snmpd
$ sudo net-snmp-create-v3-user -ro -a SHA -A AUTHPASS -x AES -X PRIVPASS monitor
$ sudo systemctl start snmpd
```

| Option | Meaning |
|---|---|
| `-l authPriv` | level |
| `-u monitor` | user |
| `-a SHA -A ...` | method and password for the proof |
| `-x AES -X ...` | method and password for the encryption |

Use SHA-256 or longer (`-a SHA-256`) where the device can do it. MD5 and DES are out of date. The passwords need at least eight characters.

The order for a change without a gap: create the user, switch the monitoring over, check, then remove the communities.

If a device knows only version 2c: a community that cannot be guessed, read only, only from the address of the monitoring, and a separate network for the management.

## Walkthrough
1. `sudo nmap -sU -p 161 10.20.4.0/24`
2. `snmpget -v2c -c public printer1 1.3.6.1.2.1.1.1.0`
3. The same with `sw-yard` and the OID of sysLocation
4. `snmpwalk -v2c -c public web01 1.3.6.1.2.1.25.4.2.1.5`
5. `snmpset` with the community `private`
6. `tcpdump -A -n -r /srv/captures/monitoring.pcap`
7. `snmpget` with this community
8. On web01: delete the line with `public`, restart snmpd
9. On web01: stop snmpd, `net-snmp-create-v3-user`, start snmpd
10. `snmpget -v3 -l authPriv -u monitor ...`
11. On web01: delete the last `rocommunity`, restart snmpd

## Further reading
- [RFC 3411: An Architecture for SNMP](https://www.rfc-editor.org/rfc/rfc3411)
- [RFC 3414: User-based Security Model for SNMPv3](https://www.rfc-editor.org/rfc/rfc3414)
- [Net-SNMP: snmpd.conf](http://www.net-snmp.org/docs/man/snmpd.conf.html)
- [CISA, alert TA17-156A: Reducing the Risk of SNMP Abuse](https://cisa.gov/ncas/alerts/TA17-156A)
