# Signing in with Kerberos and NTLM

## What you'll learn
- How a sign-in with Kerberos works, step by step
- What TGT, service ticket and SPN mean
- When Windows still uses NTLM, and why that is worse
- Which events the domain controller writes

## Three parties
**Kerberos** is named after the dog with three heads that guards the underworld. Three parties take part:

| Party | Here |
|---|---|
| The client | Lily on WS-12 |
| The service | The file server FILES01 |
| The **Key Distribution Center** (KDC), whom both trust | DC01 |

The idea: your password goes nowhere. You prove once that you know it, and then you get **tickets**.

## Step by step
```
WS-12                         DC01 (KDC)                    FILES01
  |--- 1. I am Lily ----------->|
  |<-- 2. TGT ------------------|
  |                             |
  |--- 3. TGT + "cifs/files01" >|
  |<-- 4. service ticket -------|
  |                                                            |
  |--- 5. service ticket ------------------------------------->|
  |<-- 6. welcome ---------------------------------------------|
```
1. **AS-REQ.** WS-12 makes a key from Lily's password, encrypts the current time with it, and sends it. This is **pre-authentication**.
2. **AS-REP.** DC01 has the same key. If it can read the time, the password was right. It sends a **TGT**, the Ticket Granting Ticket. It is encrypted with the key of the account `krbtgt`, which only domain controllers know.
3. **TGS-REQ.** Lily wants to open a share. WS-12 shows the TGT and names the service.
4. **TGS-REP.** DC01 sends a **service ticket**, encrypted with the key of FILES01.
5. **AP-REQ.** WS-12 gives it to FILES01. The server can read it, so it must come from the KDC. Inside are Lily's name and all her groups.
6. FILES01 compares the groups with the permissions of the folder.

Steps 1 and 2 happen once in the morning. Steps 3 to 5 happen for every new server, in the background. This is **single sign-on**.

The ticket says **who you are**, not what you may do. Everybody can get a ticket for every service.

## Tickets
```
klist          # all tickets of this session
klist tgt      # only the first one
klist purge    # delete them
```

| Field | Means |
|---|---|
| Client | Whom the ticket belongs to |
| Server | For which service. `krbtgt/HARBOURLINE.LAB` is the TGT |
| KerbTicket Encryption Type | AES-256 is good. RC4 is old and weak |
| End Time | A TGT lives 10 hours. After that Windows fetches a new one |
| Renew Time | Renewing is possible for 7 days |

A ticket is like a key. Whoever steals it from the memory of a computer can use it until it ends.

## Names of services
The name in step 3 is a **service principal name** (SPN): the kind of service, a slash, the server, and perhaps a port.

| SPN | Service |
|---|---|
| `cifs/files01` | File shares |
| `host/ws-12.harbourline.lab` | The computer itself |
| `MSSQLSvc/sql01.harbourline.lab:1433` | A database |
| `HTTP/intranet.harbourline.lab` | A web server |

The SPN stands at the account under which the service runs. So the KDC knows whose key to use. For services of Windows itself, that is the computer account.

```
setspn -L svc-sql          # the names of one account
setspn -Q MSSQLSvc/*       # who has such a name?
setspn -X                  # the same name twice? That breaks Kerberos
```

## The old way: NTLM
**NTLM** is older and works without a KDC between the two:

1. Lily says: I am Lily.
2. FILES01 sends a random number, the **challenge**.
3. WS-12 calculates an answer from the number and the **hash** of the password.
4. FILES01 cannot check it, so it asks the domain controller.

| | Kerberos | NTLM |
|---|---|---|
| Checks also the server | Yes | No |
| Works without contact to a domain controller | No | Only with local accounts |
| What is enough for an attacker | Password, key or ticket | The **hash** is enough |
| Can an answer be passed on to another server? | Hardly | Yes (relay), without signing |

Windows uses NTLM when Kerberos is not possible:

- you use an **IP address** instead of a name,
- the name has no SPN, for example an alias,
- local accounts, or computers in a workgroup,
- old programs.

Microsoft has declared NTLM outdated and is reducing it step by step. In your domain: find out who still uses it (event 4776), repair the reason, then forbid it.

## What the log says
All on the **domain controller**, in the log Security:

| Event | Means | Look at |
|---|---|---|
| **4768** | A TGT was requested: a sign-in | Account, Client Address, Result Code |
| **4769** | A service ticket was requested | Service Name, Encryption Type |
| **4771** | Pre-authentication failed | Failure Code, Client Address |
| **4776** | NTLM: a password was checked | Source Workstation, Error Code |
| **4740** | An account was locked | Caller Computer Name |

On the **server or laptop** itself: 4624 (signed in) and 4625 (failed), with the **logon type**:

| Type | Means |
|---|---|
| 2 | At the keyboard |
| 3 | Over the network, for example a share |
| 5 | A service |
| 7 | Unlocking the screen |
| 10 | Remote Desktop |
| 11 | With a remembered password, without a domain controller |

| Failure code | Means |
|---|---|
| `0x6` | This user does not exist |
| `0x12` | Disabled, locked or expired |
| `0x17` | The password has expired |
| `0x18` | Wrong password |
| `0x25` | The clocks differ too much |

| Encryption type | |
|---|---|
| `0x11`, `0x12` | AES-128, AES-256 |
| `0x17` | RC4 |

```
Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4771} -MaxEvents 5 | Format-List
```

## The clock
In step 1 the time is encrypted, so that an old message cannot be used again. If the clocks differ by **more than 5 minutes**, the domain controller refuses. The members of the domain take the time from the domain controllers, and those take it from the PDC emulator.

```
w32tm /stripchart /computer:dc01     # how large is the difference?
w32tm /resync                        # set it right. Needs administrator rights
```

## Walkthrough
1. WS-12: `klist`: 2
2. krbtgt
3. End Time minus Start Time: 10 hours
4. `dir \\files01\Shipping`
5. DC01: 4769
6. `Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4769} -MaxEvents 1 | Format-List`: 0x12
7. WS-12: `dir \\10.20.4.17\Shipping`
8. DC01: 4776
9. Event 4771: 0x18
10. 10.20.4.114
11. `setspn -Q MSSQLSvc/*`: svc-sql
12. WS-12: sign out, sign in: time
13. Sign in as `WS-12\mary`, `w32tm /resync`

## Further reading
- [Kerberos authentication overview](https://learn.microsoft.com/en-us/windows-server/security/kerberos/kerberos-authentication-overview)
- [RFC 4120, Kerberos version 5](https://www.rfc-editor.org/rfc/rfc4120)
- [Event 4771: Kerberos pre-authentication failed](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4771)
- [The evolution of Windows authentication, Microsoft](https://techcommunity.microsoft.com/blog/windows-itpro-blog/the-evolution-of-windows-authentication/3926848)
