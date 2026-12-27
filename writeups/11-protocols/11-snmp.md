# SNMP: every device tells its story

Switches, printers and servers answer questions about themselves, and some obey orders. Ask them, see who else can, and move the monitoring to the version with real passwords.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/11-protocols/11-snmp) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Asking devices

### 1. Search `10.20.4.0/24` for devices with SNMP. **How many** have this port open?

**SNMP** (Simple Network Management Protocol) lets a monitoring program ask all devices the same way: who are you, how are you, how much traffic do you have? It uses UDP, where a silent port tells nothing. So nmap asks a real SNMP question here and waits for an answer.

- Module 9 has shown the UDP scan: `sudo nmap -sU`
- `sudo nmap -sU -p 161 10.20.4.0/24`

**Answer:** `3`

### 2. Ask `printer1` what it is: `snmpget` with the community `public` and the number `1.3.6.1.2.1.1.1.0`. Which **version** of the firmware does it have?

Every piece of information has a number, an **OID** (object identifier). They form a tree, like folders. `1.3.6.1.2.1.1` is the branch "system", and it exists in every device. The **community** is a kind of password, and `public` is the one from the factory.

- `snmpget -v2c -c public printer1` and the number.
- `-v2c` is the version, `-c` the community.

**Answer:** `3.2`

### 3. And where is the switch `sw-yard`? Find the right number in the lesson, and ask it. In front of **which gate** does it stand?

Who builds a network writes down location and contact in the device itself. That is useful for colleagues, and for burglars. Attackers draw a plan of the whole network from such answers, without a single password.

- In the lesson there is a table with the numbers of the branch "system".
- sysLocation has the number `1.3.6.1.2.1.1.6.0`.

**Answer:** `2`

### 4. Now `web01`. Under `1.3.6.1.2.1.25.4.2.1.5` stand the options of all running programs. One of them contains a **password**. Which one?

A server tells even more: network cards, open ports, installed programs, running processes. And whoever starts a program with a password in its options shows this password to all of them. That is also true for `ps` on the computer itself.

- `snmpwalk` takes a branch and goes through all that is in it.
- `snmpwalk -v2c -c public web01 1.3.6.1.2.1.25.4.2.1.5`

**Answer:** `Tide-88-Rope`

## Giving orders

### 5. The message of the printer stands in `1.3.6.1.2.1.43.16.5.1.2.1.1`. The community `private` may write. Put the word `Ready` there, as Tyler has asked you to

SNMP can also **set** values. Some devices have a second community for this, from the factory `private`. Everybody who knows it can change things: a text on a display, a network card, or the whole configuration of a router.

```
snmpset -v2c -c private printer1 1.3.6.1.2.1.43.16.5.1.2.1.1 s 'Ready'
```

### 6. The monitoring uses another community for `web01`. It was a secret until somebody recorded it: `/srv/captures/monitoring.pcap`. What is it?

Somebody has done something right here: for web01, the monitoring uses a community that cannot be guessed. But versions 1 and 2c send it in plain text, with every single question, every few minutes.

- Open the file in the Packet Viewer, and look into the part Simple Network Management Protocol.
- Or in the terminal: `tcpdump -A -n -r /srv/captures/monitoring.pcap`

**Answer:** `Harbour-Watch-3`

### 7. Try this community from your own computer: ask `web01` for its name, `1.3.6.1.2.1.1.5.0`. Which **word** does snmpget answer with?

In the configuration, an address stands behind this community. So web01 accepts it only from the computer of the monitoring. To all others it says nothing. That is better than nothing, but with UDP the address of the sender can be forged.

- `snmpget -v2c -c Harbour-Watch-3 web01 1.3.6.1.2.1.1.5.0`
- It takes some seconds, because snmpget tries it several times.

**Answer:** `timeout`

## Making it safe

### 8. On `web01`, take the community `public` out of `/etc/snmp/snmpd.conf`, and restart `snmpd`

The program on Linux is called `snmpd`. Each line `rocommunity` opens a door for reading, `rwcommunity` one for writing. The line with `public` has no address behind it. So it is open for everybody.

```
[web01] sudo sed -i '/^rocommunity *public/d' /etc/snmp/snmpd.conf
[web01] sudo systemctl restart snmpd
```

### 9. Now version 3. Stop `snmpd` on `web01`, make a user `monitor` with `net-snmp-create-v3-user` who may only read, and start `snmpd` again

SNMP **version 3** has real users. The first password proves who asks (**auth**), the second one encrypts (**priv**). The tool writes only while the service is stopped, because snmpd stores its own data at the end.

```
[web01] sudo systemctl stop snmpd
[web01] sudo net-snmp-create-v3-user -ro -a SHA -A Quay-Lamp-61 -x AES -X Rope-Tide-94 monitor
[web01] sudo systemctl start snmpd
```

### 10. Ask `web01` for its name with version 3, as `monitor`, with login **and** encryption

`-l` sets the security level: `noAuthNoPriv`, `authNoPriv` or `authPriv`. Small letters `-a` and `-x` choose the methods, capital letters `-A` and `-X` are the passwords.

```
snmpget -v3 -l authPriv -u monitor -a SHA -A Quay-Lamp-61 -x AES -X Rope-Tide-94 web01 1.3.6.1.2.1.1.5.0
```

### 11. The monitoring speaks version 3 now, too. Remove the last community from `snmpd.conf`, so that nobody gets in with version 1 or 2c

As long as an old door is open, the new lock is worth nothing. First check that the new way works, then close the old one. That is what you have done here.

```
[web01] sudo sed -i '/^rocommunity/d' /etc/snmp/snmpd.conf
[web01] sudo systemctl restart snmpd
snmpget -v2c -c Harbour-Watch-3 web01 1.3.6.1.2.1.1.5.0
```
