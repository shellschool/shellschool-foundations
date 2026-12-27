# One hour at night: from computer to computer, and out

## What you'll learn
- To find data that leaves the network
- To read SMB in a recording: who, where, which file, which error
- How intruders move from one computer to the next, and how that looks
- To work backwards, and to write a timeline

> The files in this recording are random bytes and short notes. The "program" that you export is a text file.

## Three questions about each upload
A theft over the network is called **exfiltration**. It has one thing in common with every backup and every video call: many bytes go from the inside to the outside. So ask:

1. **Who receives it?** Known and expected, or new?
2. **Who sends it?** A server with this job, or a desk?
3. **When, and how much?** In working hours, or at 01:44?

**Statistics > Conversations** answers all three. Mind the direction: the columns A to B and B to A are separate. A download of 200 MB is a video. An *upload* of 200 MB from a desk needs an explanation.

The content is usually encrypted, and often packed before that. But the **amount** remains. If somebody reads 174 kilobytes from a server and shortly afterwards a little more goes out, you know enough to go on.

## Reading SMB
SMB is the protocol of shared folders on Windows. You know it from module 11. In a recording you see this order:

| Command | `smb2.cmd` | Tells you |
|---|---|---|
| Negotiate | 0 | Which versions both sides can speak |
| Session Setup | 1 | **Which account**: `NTLMSSP_AUTH, User: DOMAIN\name` |
| Tree Connect | 3 | **Which share**: `\\SERVER\share` |
| Create | 5 | Open or make a **file**, with its name |
| Read, Write | 8, 9 | The content |
| Close | 6 | Done |

The answers carry a status:

| Status | Number | Means |
|---|---|---|
| STATUS_SUCCESS | 0 | Done |
| STATUS_MORE_PROCESSING_REQUIRED | 0xc0000016 | Normal in the middle of a login |
| STATUS_LOGON_FAILURE | 0xc000006d | Wrong name or password |
| STATUS_ACCESS_DENIED | 0xc0000022 | Known, but not allowed |

Without encryption (SMB 3 can do it), the files themselves are in the recording. **File > Export Objects > SMB** saves them.

## From desk to desk
The first computer that an intruder controls is seldom the one with the treasure. So he looks around, collects accounts, and goes on. This is **lateral movement**. The typical ways are SMB with administrative shares, RDP (3389), SSH (22) and the remote administration of Windows (135, 5985).

| Sign | Why it is remarkable |
|---|---|
| A desk opens SMB or RDP to **another desk** | Desks talk to servers, seldom to each other |
| One account on several computers within a minute | People do not do that |
| `ADMIN$` or `C$` | Hidden shares, only for administration |
| A file with the ending .exe is written there, and the computer begins to report outwards | The next link of the chain |
| Logon failures on one computer after the other | Somebody tries a password everywhere |

Often one thing makes this possible: the **same administrator password on all computers**. Whoever has it once, has it everywhere.

## Working backwards
You seldom find the beginning first. You find the end: something is gone. Then go back step by step:

```
who sent it out?  →  where did he get it?  →  how did he come onto this computer?  →  and onto the one before?
```

Write down for each step: time, from, to, account, what. Always in UTC, and with the number of the packet. In the end, turn the list round, and you have the **timeline**.

At each step also ask: is there another explanation? A backup, an update, an administrator who works at night? Write down why you exclude it.

## What helps
- **No common local administrator password.** Windows can give each computer its own one (LAPS)
- **Rules between desks**: block SMB, RDP and SSH from desk to desk
- **Access only for those who need it**, and a second factor for important data
- **An alarm** for administrator accounts at unusual times, and for uploads from desks at night
- **After a find**: separate all affected computers at the same time, change the passwords of all accounts that were used, and look for the same fingerprint everywhere

If personal data is lost, laws such as the GDPR may require a report within 72 hours. So call the person in charge early, not when everything is finished.

## Walkthrough
1. Statistics > Conversations, IPv4, sort by Bytes. Compare with `/srv/captures/README.txt`
2. Go down the list, only addresses outside
3. The other address in the same line
4. Filter this address, View > Time Display Format > UTC Time of Day
5. Filter `smb2 && ip.src == 10.20.4.41 && ip.dst == 10.20.4.30`, look for Tree Connect
6. Filter `smb2.cmd == 8 && ip.src == 10.20.4.41`
7. Filter `tls.handshake.ja4 contains "97f8aa674fd9" && ip.src == 10.20.4.41`
8. Filter `smb2 && ip.dst == 10.20.4.41 && tcp.dstport == 445`
9. In the same list, the Session Setup with NTLMSSP_AUTH
10. Filter `smb2.nt_status == 0xc000006d`
11. Filter `smb2.cmd == 9`
12. File > Export Objects > SMB, choose the file, Save, and type the full path
13. Put your notes in order, then open the app Report

## Further reading
- [MITRE ATT&CK: Lateral Movement (TA0008)](https://attack.mitre.org/tactics/TA0008/)
- [MITRE ATT&CK: Remote Services, SMB/Windows Admin Shares (T1021.002)](https://attack.mitre.org/techniques/T1021/002/)
- [NIST SP 800-61 Rev. 3: Incident Response Recommendations](https://csrc.nist.gov/pubs/sp/800/61/r3/final)
