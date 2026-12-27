# Choosing the safe version

Almost every old protocol has a safe successor. Make an inventory of a small network, check three certificates, find a removed STARTTLS in a recording, and decide for each service. Replace it, encrypt it, or close it.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/11-protocols/15-secure-choices) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The inventory

### 1. Begin with the inventory: scan `old01`. **How many** TCP ports are open?

Nobody can protect what he does not know. So every clean-up begins with a list: which computer, which port, which service, who needs it? You have scanned single ports so far. Now look at a whole server.

- `nmap old01` looks at the thousand most common ports.
- Count the lines with `open`.

**Answer:** `4`

### 2. Now `ldap01`. The directory waits on two ports. Which one is encrypted **from the first byte**?

Many old protocols have got a twin: the same language, but inside TLS, on a port of its own. In names, an `s` for secure often stands at the end. nmap calls this one `ldapssl`.

- `nmap ldap01`
- 389 is the normal port, and it can only change to TLS later, with StartTLS.

**Answer:** `636`

## Checking certificates

### 3. Test the best server first: `openssl s_client -connect web01:443 < /dev/null`. Which **version** of TLS do the two agree on?

`openssl s_client` opens a TLS connection to any service and tells everything about it. `< /dev/null` ends it at once. Look at three lines: the subject, the version, and `Verify return code: 0 (ok)`.

- The command is in the task. Look near the end of the output.
- The line begins with `New,`.

**Answer:** `TLSv1.3`

### 4. The same with the encrypted port of `ldap01`. The line `Verify return code` shows an error. Which **number** does it have?

A certificate has an end. After that, nobody vouches for it any more. Careful programs refuse the connection, and careless administrators then switch the check off. That is worse than the old certificate.

- `openssl s_client -connect ldap01:636 < /dev/null`
- The line `Verify return code` stands near the end. `v:NotAfter` shows the day.

**Answer:** `10`

### 5. `mail01` on port 587 begins in plain text, so openssl needs `-starttls smtp`. For which **name** was the certificate made?

Each certificate names the computers for which it is valid. Somebody has moved the mail server to a new name and taken the old certificate along.

- `openssl s_client -connect mail01:587 -starttls smtp < /dev/null`
- Look for the line `subject=`.

**Answer:** `mail-old.harbourline.lab`

### 6. openssl checks the name only if you ask for it. Add `-verify_hostname mail01.harbourline.lab`. Which **number** does the error have now?

Without this option, openssl says `ok`, because the certificate itself is genuine. That is the trap: a genuine certificate for **another** name proves nothing. Browsers and mail programs always compare the name. Some scripts do not.

- Put `-verify_hostname mail01.harbourline.lab` into the command.
- Again the line `Verify return code`.

**Answer:** `62`

## A removed offer

### 7. Mary was in a hotel, and `/srv/captures/hotel.pcap` was recorded on her laptop. Look at the answer to `EHLO`. What stands in the place where our server offers **STARTTLS**?

STARTTLS is only an offer, and it travels in plain text. Somebody in the middle, here a device in the network of the hotel, can cross it out. The length stays the same, so nobody notices.

- Open the file in the Packet Viewer, filter `smtp`. Or use `tcpdump -A`.
- Compare the list after EHLO with the one of the real server in lab 6: PIPELINING, SIZE, ...

**Answer:** `XXXXXXXA`

### 8. Her mail program found no STARTTLS, and went on without it. Which **password** did it give away?

The mail program was set to "TLS if possible". It was not possible, so it sent the password openly. With the setting "TLS always" it would have stopped, and Mary would have been annoyed, but safe.

- The next line of the client is `AUTH PLAIN` with a Base64 text, as in lab 6.
- `echo AG1hcnkASGFyYm91ci1Sb3NlLTM= | base64 -d`

**Answer:** `Harbour-Rose-3`

## Three ways to act

### 9. Now act. On `old01`, nobody needs FTP and Telnet any more, because SSH can do both. Switch off `vsftpd` and `inetutils-inetd`, also for the next start

The best repair is the one that makes the list shorter. FTP and Telnet do nothing here that SSH cannot do better. In real life, look into the logs first to see who still uses them.

```
[old01] sudo systemctl disable --now vsftpd inetutils-inetd
```

### 10. VNC and SNMP on `old01` have no encryption, but somebody still needs them. Let both listen only on the computer itself, for use through SSH

Some services are needed and cannot encrypt. Then they must not be reachable from the network. They listen on `127.0.0.1`, and those who need them come through an SSH tunnel. You know both files from labs 11 and 13.

```
[old01] sudo sed -i 's/^# \($localhost = \)/\1/' /etc/tigervnc/vncserver-config-defaults
[old01] sudo sed -i 's/^agentaddress.*/agentaddress  127.0.0.1/' /etc/snmp/snmpd.conf
[old01] sudo systemctl restart tigervncserver@:1 snmpd
```

### 11. On `mail01`, all programs use port 993. Close the other door for reading mail, port **143**, in `/etc/dovecot/conf.d/10-master.conf`: `port = 0`. Then restart `dovecot`

On port 143, even a client that is set wrongly gets an answer, and may talk too much. On 993 nothing goes without TLS. So the old port can go. `port = 0` is the way in which Dovecot says: this door does not exist.

```
[mail01] sudo sed -i 's/#port = 143/port = 0/' /etc/dovecot/conf.d/10-master.conf
[mail01] sudo systemctl restart dovecot
```

### 12. Scan `old01` once more, from your computer. How many TCP ports are open now?

A change is finished when you have looked at it from outside. Write both scans into the list for the insurance company, before and after, with the date.

- The same command as at the beginning.
- Only SSH should be left.

**Answer:** `1`
