# Case file: Invoice 4518

## What you'll learn
- To follow one person through the logs of several protocols
- To put single traces into one timeline
- To look for what an intruder has left behind
- To close the doors in the right order
- To write a report that others can use

This lab gives you a goal, but not the way. All tools come from the labs of this module. If you are stuck, the hints help, and the table below tells you where to look again.

## Where to begin
Begin with what you have, and ask the same four questions about every trace:

| Question | Example |
|---|---|
| Where does it come from? | address, user, program |
| When was it? | exact time, and is the clock right? |
| What happened directly before? | the lines above it in the log |
| Where else does this address or name appear? | search in all other logs |

The best friend of an investigator is something that appears **twice**: the same address in two logs, the same amount in a letter and in a file.

| Protocol | Log or file | Lab |
|---|---|---|
| SMTP, IMAP | `/var/log/mail.log` | 6 and 8 |
| headers of a mail | the mail itself | 6 and 7 |
| SSH | `/var/log/auth.log` | 4 |
| keys | `~/.ssh/authorized_keys` | 5 |
| SMB | recordings, `/etc/samba/smb.conf` | 9 |

`sudo grep ADDRESS FILE` is the most used command of the day.

## Reading the recording
Without encryption, SMB is an open book. In the Packet Viewer, with the filter `smb2`:

| Packet | Tells |
|---|---|
| Session Setup Request | the user name |
| Tree Connect Request | the share |
| Create Request | the file that is opened |
| Read Request | how much was read |

Ask who is **really** the source. An attacker rarely goes straight to his target. He takes over one computer, and goes on from there. This is called **lateral movement**. So a computer from your own network can be the "thief" in a recording, although its owner is asleep.

## Following the address
Sort what you find by time:

```
02:04 - 02:11  mail01   eight users, one wrong password each
02:12:44       mail01   ...
02:31:08       jump01   ...
02:36:12       files01  ...
```

Typical chains look like this:

1. **Access**: a guessed, stolen or reused password.
2. **Looking around**: mails, shares, wikis. What is there, how do people work here?
3. **Moving on**: to the next computer, with what was found.
4. **Staying**: a key, a new user, a scheduled job, a forwarding rule in the mailbox.
5. **Aim**: money, data, or ransom.

Every step is a chance to notice it. And one single closed door in the middle breaks the chain.

## What he left behind
Before you say "it is over", look for things that survive a new password:

| Place | Command |
|---|---|
| SSH keys, for all users | `sudo cat /home/*/.ssh/authorized_keys` |
| new users | `tail /etc/passwd` |
| scheduled jobs | `sudo ls /etc/cron.d /var/spool/cron/crontabs` |
| open sessions | `who`, `ss -tnp` |
| rules in the mailbox | settings of the mail program |

## The right order
1. **Save** the evidence: copy logs and recordings, note times, change nothing.
2. **Tell** the people who have to decide. In a company, that is never you alone.
3. **Take away** what he has brought: keys, users, programs.
4. **Change** what he has stolen: passwords, at every place where they were used.
5. **Close** the way by which he came.
6. **Watch** if he comes back.

Close steps 3 to 5 quickly one after the other. Between them, he may still be in the house. If the evidence shows that money is about to flow, stopping the payment comes before everything else.

In many countries, stolen personal data must be reported to an authority within a short time, in the European Union within 72 hours. Somebody in the company has to know this before it happens.

## Writing it down
A good report is short:

- What happened, in two sentences that everybody understands.
- The timeline, with one time zone for all lines.
- What is proven, and what is only suspected. Keep the two apart.
- What was done, by whom, and when.
- What changes from now on, with a name and a date behind each point.

No blame. Tyler had a password that somebody could guess, but the rule for a second factor was missing. A report that hunts guilty people gets fewer honest answers the next time.

## Walkthrough
1. Read the line `Received` in `payment.eml`
2. Search for the amount below `/srv` on files01
3. Read `files01-night.pcap`, filter `smb2`
4. Search for the address in `auth.log` on jump01
5. Search for the address in `mail.log` on mail01
6. Read the mailbox of Tyler
7. Look at his `authorized_keys` on jump01
8. Remove the foreign key
9. New passwords for Tyler, on both servers
10. SSH on jump01 only with keys
11. The share `invoices$` only for Paige
12. The report

## Further reading
- [NIST SP 800-61: Incident Response Recommendations](https://csrc.nist.gov/pubs/sp/800/61/r3/final)
- [MITRE ATT&CK: Password Spraying](https://attack.mitre.org/techniques/T1110/003/)
- [MITRE ATT&CK: SSH Authorized Keys](https://attack.mitre.org/techniques/T1098/004/)
- [FBI, IC3: Business Email Compromise Tactics](https://www.ic3.gov/PSA/2023/PSA230324)
