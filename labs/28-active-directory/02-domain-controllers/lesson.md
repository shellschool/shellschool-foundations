# Domain controllers and replication

## What you'll learn
- What runs on a domain controller, and where the directory is stored
- How a computer finds its domain controller
- What the five operations master roles are for
- How domain controllers copy changes, and how to check their health

## What a domain controller is
A **domain controller** (DC) is a Windows Server with the role **Active Directory Domain Services**. It does three things:

1. It stores a copy of the directory and answers questions about it.
2. It checks passwords and gives out tickets for signing in.
3. It gives all computers the rules of the company (Group Policy).

A server becomes a DC in two steps: install the role, then promote the server. You do not do this here, but this is how it looks:

```
Install-WindowsFeature AD-Domain-Services -IncludeManagementTools
Install-ADDSForest -DomainName harbourline.lab          # the first DC of a new forest
Install-ADDSDomainController -DomainName harbourline.lab # one more DC
```

**Always have two or more.** Every DC holds the complete directory. If one is down, the other one answers.

A DC is not a file server, not a web server, and nobody surfs the internet on it. The fewer programs, the fewer ways in.

## Inside a domain controller
| Service | Name | Does |
|---|---|---|
| Active Directory Domain Services | `NTDS` | The directory itself |
| Kerberos Key Distribution Center | `Kdc` | Gives out tickets |
| DNS Server | `DNS` | Names, also "where is a domain controller?" |
| Netlogon | `Netlogon` | Secure channel to the members, registers the DNS records |
| DFS Replication | `DFSR` | Copies the folder SYSVOL to the other DCs |
| Active Directory Web Services | `ADWS` | PowerShell talks to it |
| Windows Time | `W32Time` | The clock |

The database is the file `C:\Windows\NTDS\ntds.dit`. It holds everything, also the **hashes** of all passwords. Whoever copies this file can try passwords at home in peace. That is why backups of a DC are as secret as the DC.

Two shares exist only on domain controllers:

| Share | Contains |
|---|---|
| `SYSVOL` | The files of the Group Policies, in the folder `Policies` |
| `NETLOGON` | Logon scripts |

Every user of the domain can read them. They are no place for passwords.

| Port | For |
|---|---|
| 53 | DNS |
| 88 | Kerberos |
| 135, 49152 and up | RPC, for example replication |
| 389, 636 | LDAP, LDAP with TLS |
| 445 | SMB, for SYSVOL |
| 464 | Password changes |
| 3268, 3269 | Global catalog |

A computer that listens on 53, 88 and 389 together is almost certainly a domain controller. A port scan finds them in minutes.

## How a computer finds one
A member asks DNS for a list of domain controllers, tries them, and prefers one that is near. You can watch the result:

```
nltest /dsgetdc:harbourline.lab
$env:LOGONSERVER
Test-NetConnection dc01 -Port 389
```
The variable LOGONSERVER holds the DC that signed you in. The first command asks now.

## The five roles
All DCs are equal, and each of them accepts changes. This is called **multi-master**. But for a few jobs, two at the same time would cause chaos. These jobs are the **operations master roles**, also called **FSMO** roles:

| Role | One per | Job |
|---|---|---|
| Schema master | forest | Changes of the schema |
| Domain naming master | forest | Adding and removing domains |
| PDC emulator | domain | Fresh passwords, account lockout, the time |
| RID master | domain | Gives each DC blocks of numbers for new SIDs |
| Infrastructure master | domain | References to objects of other domains |

```
netdom query fsmo
Move-ADDirectoryServerOperationMasterRole DC02 RIDMaster
```
In a small company all five often sit on the first DC. That is fine, as long as you know it before you switch that server off. If the RID master is away, nothing happens for a long time, until a DC has used up its numbers.

## Replication
Copying changes between DCs is called **replication**. Only changes are sent, not the whole directory.

- In one building it takes seconds.
- Between two **sites** it follows a plan, by default every 180 minutes, to spare a slow line.
- If the same attribute was changed on two DCs, the later change wins.

There are two different copies: the directory (service `NTDS`) and the files of SYSVOL (service `DFSR`). One can be broken while the other one works. Then, for example, a new policy exists in the directory, but its files are missing.

```
repadmin /replsummary     # one line per DC: how long ago, how many errors
repadmin /showrepl        # every neighbour, with the last success
repadmin /syncall         # replicate now
```
In the console **Active Directory Sites and Services** you find the same: site, Servers, the server, NTDS Settings, then right-click the connection and **Replicate Now**.

A DC that has not replicated for 180 days must not come back. It still knows objects that all the others have deleted long ago.

## Is it healthy?
`dcdiag` runs about 20 tests. With `/q` it prints only what is wrong:

```
dcdiag /q
dcdiag /test:services
```
Run it after every change, and once a week without a reason.

## Walkthrough
1. `Get-ADDomainController -Filter *`: 2
2. DC02 has 10.20.8.5
3. `Get-Service | Where-Object DisplayName -like '*Key Distribution*'`: Kdc
4. `dir C:\Windows\NTDS`: ntds.dit
5. `Get-SmbShare`: SYSVOL
6. WS-12: `$env:LOGONSERVER`: DC01
7. WS-12: `Test-NetConnection dc01 -Port 389`
8. `netdom query fsmo`: 5
9. `Move-ADDirectoryServerOperationMasterRole DC02 RIDMaster`
10. `dcdiag /q`: DFSR
11. `Start-Service DFSR`
12. `repadmin /replsummary`: 7 hours
13. `repadmin /syncall`

## Further reading
- [Operations master roles](https://learn.microsoft.com/en-us/troubleshoot/windows-server/active-directory/fsmo-roles)
- [Service overview and network port requirements for Windows](https://learn.microsoft.com/en-us/troubleshoot/windows-server/networking/service-overview-and-network-port-requirements)
- [Diagnose replication failures, with repadmin](https://learn.microsoft.com/en-us/troubleshoot/windows-server/active-directory/diagnose-replication-failures)
