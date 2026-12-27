# Domain controllers and replication

The directory lives on servers called domain controllers. See what is inside one, which roles it has, how two of them stay equal, and find out what is wrong with DC01.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/28-active-directory/02-domain-controllers) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Two servers, one directory

### 1. How many domain controllers does `harbourline.lab` have?

Before you change anything in a domain, find out which servers hold it. This is also the first question of every tester, and of every attacker.

- The command begins with `Get-ADDomainController`.
- Without a filter it shows only one. Add `-Filter *`.

**Answer:** `2`

### 2. What is the IPv4 address of `DC02`?

DC02 stands in Northport, in another building and another network. If HQ has no power, Northport can still work. That is the idea of two.

- The property is called IPv4Address.
- `Get-ADDomainController DC02`

**Answer:** `10.20.8.5`

### 3. One service on DC01 gives out Kerberos tickets. What is its short **Name**?

A domain controller is not one program, but a group of services that depend on each other. KDC is a word you will meet often: Key Distribution Center.

- List the services and look for the word Kerberos in the display name.
- `Get-Service | Where-Object DisplayName -like '*Key Distribution*'`

**Answer:** `kdc`

### 4. Look into `C:\Windows\NTDS`. Which file is the database of the directory?

All people, computers, groups and password hashes of the company are in one file. It is always in use, so it cannot be copied like other files. Attackers know tricks for that, and good monitoring watches for them.

- `dir C:\Windows\NTDS`
- The files that begin with edb are logs. The largest one is the database.

**Answer:** `ntds.dit`

### 5. Two shares exist only on domain controllers. Which one holds the files of the Group Policies?

Every computer of the domain reads these shares, several times a day. If they are missing, no policy arrives any more.

- List the shares: `Get-SmbShare`.
- NETLOGON holds scripts. The other one has a subfolder Policies.

**Answer:** `sysvol`

## From the side of a laptop

### 6. On **WS-12**: which domain controller does this laptop use?

Lily signed in on WS-12 this morning. A domain controller checked her password, and Windows remembers which one in a variable.

- Go to the **Remote Desktop** window. The prompt there belongs to WS-12.
- `$env:LOGONSERVER`, or `nltest /dsgetdc:harbourline.lab`

**Answer:** `dc01`

### 7. Test from WS-12 whether DC01 answers on the port of LDAP

If people cannot sign in, ask first: does the domain controller answer at all? The table in the lesson lists the ports. LDAP is one of them.

```
[ws12] Test-NetConnection dc01 -Port 389
```

## Roles

### 8. How many of the five operations master roles does DC01 hold?

Harbourline is small, so the first server got all special jobs. This is normal. Dangerous is only when nobody knows it.

- The old command is the shortest one: `netdom query fsmo`.
- Count the lines that name DC01.

**Answer:** `5`

### 9. Give the role **RID master** to DC02

A role can move while both servers run, and nobody notices anything. If a server is dead for ever, an administrator takes its roles by force on another one. That is called seizing.

```
Move-ADDirectoryServerOperationMasterRole DC02 RIDMaster
```

## The mail of the night

### 10. Now the mail of the night: run `dcdiag /q`. Which service is stopped?

`dcdiag` asks the server the questions that an experienced administrator would ask. Without `/q` you must search the one bad line between twenty good ones.

- `dcdiag /q` prints only problems.
- Read the line that ends with "is stopped on [DC01]".

**Answer:** `dfsr`

### 11. Start this service again

While this service rests, the files of SYSVOL are not copied. New policies would reach the computers in Northport only in part. In real life, also ask why it stopped: the System log knows more.

```
Start-Service DFSR
```

### 12. How many hours ago did the domain controllers copy from each other for the last time?

DC01 and DC02 are in different sites, so they exchange changes only every 180 minutes. But this was longer ago.

- `repadmin /replsummary` has one line per server.
- The column is called largest delta: the time since the last success.

**Answer:** `7`

### 13. Do not wait for the next time. Replicate now

After an important change, for example when you disable the account of an attacker, you do not want to wait three hours until the other office knows it.

```
repadmin /syncall
```
