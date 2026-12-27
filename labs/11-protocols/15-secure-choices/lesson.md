# Choosing the safe version

## What you'll learn
- Which protocols have a safe version, and on which port it waits
- To test the encryption of any service with one tool
- The three classic errors of certificates
- How an attacker removes an offer of encryption, and what stops him
- To decide: replace, encrypt, or close

## First the list
Write down for every service: computer, port, protocol, who uses it, encrypted or not, decision. `nmap` finds the open ports, `ss -tlnp` on the server names the program, and the logs name the users.

| Question | If the answer is no |
|---|---|
| Does somebody still need it? | close it |
| Is there a safe successor? | limit it to a few computers |
| Can we demand encryption? | offer it, find out who does not use it, help them |
| Is the certificate checked? | repair the certificate, and then the client |

## Old and new
| Old | Port | Safe version | Port |
|---|---|---|---|
| Telnet | 23 | SSH | 22 |
| FTP | 21 | SFTP (SSH), or FTPS | 22, or 21 with `AUTH TLS` |
| HTTP | 80 | HTTPS | 443 |
| SMTP for people | 25 | submission with STARTTLS, or submissions | 587, 465 |
| POP3 | 110 | POP3S | 995 |
| IMAP | 143 | IMAPS | 993 |
| LDAP | 389 | StartTLS, or LDAPS | 389, 636 |
| SNMP 1 and 2c | 161 | SNMPv3 with authPriv | 161 |
| SMB1 | 445 | SMB3 with encryption | 445 |
| NFS with `sec=sys` | 2049 | NFS with `sec=krb5p` | 2049 |
| VNC | 5900 and up | VNC through SSH, or VeNCrypt with TLS | 22 |
| RDP | 3389 | RDP with NLA, behind a VPN | |
| syslog with UDP | 514 | syslog with TLS | 6514 |
| NTP | 123 | NTP with NTS | 123, and 4460 for the keys |
| DNS | 53 | DNS over TLS, DNS over HTTPS | 853, 443 |

There are two ways to TLS:

| | From the first byte | STARTTLS |
|---|---|---|
| Example | IMAPS, port 993 | SMTP, port 587 |
| Begins | encrypted | in plain text, then the client asks |
| Danger | none of this kind | the offer can be removed |
| Test | `-connect mail01:993` | `-connect mail01:587 -starttls smtp` |

## Testing with openssl
```
$ openssl s_client -connect web01:443 < /dev/null
```

| Line | Tells |
|---|---|
| `subject=` | for whom the certificate was made |
| `issuer=` | who has signed it |
| `v:NotBefore ... NotAfter` | from when until when |
| `New, TLSv1.3, Cipher is ...` | version and method |
| `Verify return code` | 0 is good, everything else needs an explanation |

`-starttls` knows smtp, imap, pop3, ftp, ldap and more. TLS 1.2 and 1.3 are fine. TLS 1.0 and 1.1 were withdrawn in 2021 (RFC 8996), all versions of SSL long before. If openssl says `wrong version number`, the server speaks no TLS on this port, or not from the start.

## Three classic errors
| Number | Message | Reason | Right answer |
|---|---|---|---|
| 10 | certificate has expired | forgotten to renew | renew, automatically from now on |
| 62 | hostname mismatch | made for another name | new certificate with all names |
| 18 | self-signed certificate | nobody has confirmed it | certificate of the own authority |

openssl checks the **name** only with `-verify_hostname`. Browsers always check it.

The wrong answer to all three is an option such as `-k`, `--insecure` or "accept all certificates". The connection is then encrypted, but perhaps with an attacker. If you find such an option in scripts, repair the certificate and take it out.

## Downgrade
With STARTTLS, the server says in plain text: "I can do TLS". Somebody in the middle can overwrite this line:

```
250-SIZE 10240000
250-XXXXXXXA          (here stood STARTTLS)
250-AUTH PLAIN LOGIN
```

Some firewalls have really done exactly this, in order to be able to read the mails. The client believes that there is no TLS. What happens then depends on its setting:

| Setting | Behaviour |
|---|---|
| "if possible", `may`, `-Z`, `--ssl` | goes on in plain text |
| "always", `encrypt`, `-ZZ`, `--ssl-reqd` | stops with an error |

Such a **downgrade** exists for many protocols: older TLS versions, SMB1, weak methods of SSH. The remedy is always the same: both sides refuse the weak version, and do not only prefer the strong one.

## Replace, encrypt, close
In this order:

1. **Close** what nobody needs. The safest service is the one that is not there.
2. **Replace** what has a safe successor.
3. **Encrypt**, and demand it on both sides.
4. **Limit** the rest: only on `127.0.0.1` with an SSH tunnel, or in a network of its own, behind a jump host.

| Service | How to limit it to the computer itself |
|---|---|
| VNC (TigerVNC) | `$localhost = "yes";` |
| SNMP | `agentaddress 127.0.0.1` |
| Dovecot | `port = 0` closes one door |
| many others | a line with `listen` or `bind` in the configuration |

Afterwards test from outside, and write down what you have changed. Things that nobody has written down are switched on again next year.

## Walkthrough
1. `nmap old01`
2. `nmap ldap01`
3. `openssl s_client -connect web01:443 < /dev/null`
4. The same with `ldap01:636`
5. `mail01:587` with `-starttls smtp`
6. In addition `-verify_hostname mail01.harbourline.lab`
7. `tcpdump -A -n -r /srv/captures/hotel.pcap`
8. Decode the line `AUTH PLAIN` with `base64 -d`
9. On old01: `sudo systemctl disable --now vsftpd inetutils-inetd`
10. On old01: VNC and SNMP only on `127.0.0.1`, restart both
11. On mail01: `port = 0` for `imap`, restart dovecot
12. `nmap old01` once more

## Further reading
- [NIST SP 800-52: Guidelines for TLS](https://csrc.nist.gov/pubs/sp/800/52/r2/final)
- [RFC 8996: Deprecating TLS 1.0 and TLS 1.1](https://www.rfc-editor.org/rfc/rfc8996)
- [RFC 9325: Recommendations for Secure Use of TLS](https://www.rfc-editor.org/rfc/rfc9325)
- [openssl s_client, manual page](https://docs.openssl.org/master/man1/openssl-s_client/)
