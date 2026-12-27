# PCI DSS: prove it

## What you'll learn
- What good evidence looks like, and what never belongs into it
- To turn nine requirements of PCI DSS into commands
- To deal with a gap that you find yourself
- To protect evidence against later changes

The requirements are described in our own words, for version 4.0.1, as of December 2026. This is no legal advice.

## What evidence is
A **control** is something that you do. **Evidence** is something that lets a stranger believe it. An assessor uses four ways: he **examines** documents and settings, **observes** how something is done, **interviews** people, and tries it himself. In this lab, you give him files.

Good evidence

- comes from the **system itself**, not from memory
- is **complete**: the whole list, with the headings
- has a **date** and shows from which system it comes
- is **repeatable**: somebody else can run the same command
- contains **no secrets**

```
sudo ufw status verbose > ~/evidence/firewall.txt
```

`>` writes the output of a command into a file. Error messages do not go there. So a command that failed leaves an empty file, and an empty file is the most frequent mistake of all. **Look at the file before you hand it in.**

With `sudo`, the command runs as root, but the file belongs to you: your own shell opens it.

## No secrets in the evidence folder
The evidence folder is copied: to the assessor, to the bank, into a mail. So it must not contain password hashes, private keys, full card numbers or lists with illnesses. Show the **setting**, not the secret.

| The question | Wrong | Right |
|---|---|---|
| How are passwords stored? | A copy of `/etc/shadow` | The line with `pam_unix.so` in `/etc/pam.d/common-password` |
| Is the key protected? | The key | `ls -l` of the key file |
| How are cards stored? | A full number | Rows with masked numbers |

`yescrypt` in this line is a modern method that makes guessing slow. If a hash has been handed around by mistake, the passwords behind it must be changed.

## Nine requirements and their commands
| Number | In plain words | A way to show it |
|---|---|---|
| 1.2.7 | Look at the firewall rules at least every six months | `sudo ufw status verbose` |
| 3.5.1 | A stored card number is unreadable | Five rows of the table |
| 8.2.5 | Access ends at once when somebody leaves | Active accounts beside the staff list |
| 8.2.6 | Accounts without use are off after 90 days | Active accounts with the last sign-in |
| 8.3.2 | Stored passwords are protected with strong cryptography | The setting for the method |
| 8.3.4 | Locked after at most 10 wrong attempts, for at least 30 minutes | `/etc/security/faillock.conf` |
| 8.4.2 | A second factor for everybody who comes in over the network | The settings of the SSH server |
| 10.5.1 | Logs of 12 months, the last three at hand | The list of the log files |
| 10.6.1 | The clocks are synchronised | `timedatectl` |

Two of them in detail:

**faillock.** `deny = 10` is the number of attempts, `unlock_time = 1800` is the time in seconds, and `0` means that only an administrator can unlock. On Ubuntu, these settings only have an effect if the module `pam_faillock` is switched on. A careful assessor asks for this, too, or he types ten wrong passwords himself.

**SSH.** `AuthenticationMethods publickey,keyboard-interactive` with a **comma** means: first the key, and then the code. With a **space** between them, one of the two would be enough. Both methods must also be switched on: `KbdInteractiveAuthentication yes` is needed for the code, or the server refuses to start with this setting. The code itself is checked by a PAM module, which this lab leaves out.

## Asking the database
`psql` can run one statement and end. With `>`, the answer becomes evidence:

```
psql pay -c "SELECT * FROM payments LIMIT 5" > ~/evidence/cards.txt
psql pay -c "SELECT username, last_login FROM accounts WHERE active ORDER BY last_login"
psql pay -c "UPDATE accounts SET active = false WHERE username = 'testuser'"
```

Switch accounts **off** and do not delete them. Old lines in the log still point to the name, and in a year somebody must be able to find out who it was.

90 days before 18 November 2026 is 20 August. The database can calculate it: `DATE '2026-11-18' - 90`.

## When you find a gap
A missing log, an account that is still open: this is normal. What counts is what you do next.

1. **Do not hide it.** Never change a date, never write a log line yourself.
2. **Repair it**, and write down what it was, since when, and what you did.
3. **Ask for the cause.** The account of a former colleague was open because nobody had told the IT. Closing it repairs the case, not the cause. Lab 13 is about this.

An assessor who sees a gap that you found yourself trusts you more afterwards, not less.

## Seal it
Evidence must not change after it was handed in. A list of **check sums** shows every change:

```
sha256sum ~/evidence/* > ~/evidence.sha256       make the list
sha256sum -c ~/evidence.sha256                   compare later
```

Write the list into another folder, or it would contain itself. Keep it somewhere else than the files.

## Walkthrough
1. `sudo ufw status verbose > ~/evidence/firewall.txt`, then hand it in.
2. Hand in `passwords-martin.txt`: it comes back, because of the hashes.
3. `rm ~/evidence/passwords-martin.txt`, `grep pam_unix.so /etc/pam.d/common-password > ~/evidence/passwords.txt`
4. `timedatectl > ~/evidence/time.txt`
5. Set `deny = 10` and `unlock_time = 1800`, then `cat /etc/security/faillock.conf > ~/evidence/lockout.txt`
6. `cat /etc/ssh/sshd_config.d/10-pay.conf > ~/evidence/ssh.txt`
7. `ls /var/log/pay`: March 2026 is missing.
8. `sudo cp /var/backups/logs/pay-2026-03.log /var/log/pay/`, then `ls -l /var/log/pay > ~/evidence/logs.txt`
9. `psql pay -c "SELECT * FROM payments LIMIT 5" > ~/evidence/cards.txt`
10. Two accounts: testuser and sarah.
11. Switch both off, then write the list with `last_login`.
12. Neil Barton is not on the list of the staff. Switch `neil` off, then write the list with `person`.
13. `sha256sum ~/evidence/* > ~/evidence.sha256`

## Further reading
- [PCI Security Standards Council: PCI DSS](https://www.pcisecuritystandards.org/standards/pci-dss/)
- [NIST SP 800-92: guide to computer security log management](https://csrc.nist.gov/pubs/sp/800/92/final)
- [OpenSSH: the manual of sshd_config](https://man.openbsd.org/sshd_config)
