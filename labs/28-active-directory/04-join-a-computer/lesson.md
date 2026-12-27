# Bring a computer into the domain

## What you'll learn
- What a computer needs before it can join a domain
- How to join, and what changes on the computer and in the directory
- What the secure channel is
- Why ordinary users can add computers, and how to stop it

## Before you join
| Needed | Check |
|---|---|
| Edition | Windows Pro, Enterprise or Education. Windows Home cannot join a domain |
| Network | The computer reaches a domain controller |
| **DNS** | The computer asks a DNS server that knows the domain, usually the domain controller |
| Time | The clock is right. More than 5 minutes difference, and Kerberos refuses |
| Name | At most 15 characters, unique in the domain |
| An account | Somebody who may add computers |

Most failures come from **DNS**. A computer does not look for "the domain controller". It asks DNS: who offers the service `_ldap._tcp.dc._msdcs.harbourline.lab`? The router at home or a public DNS server cannot answer that.

```
Get-DnsClientServerAddress
Set-DnsClientServerAddress -InterfaceAlias Ethernet -ServerAddresses 10.20.4.5
nltest /dsgetdc:harbourline.lab
```
In a company the DHCP server hands out the right address, so nobody types it.

## Prepare the account
If you do nothing, a new computer lands in the container **Computers**. No Group Policy of an OU reaches it there. Better: create the account first, in the right OU. This is called **pre-staging**.

```
New-ADComputer WS-30 -Path "OU=Workstations,OU=Harbourline,DC=harbourline,DC=lab"
```
In the console: right-click the OU, **New**, **Computer**. Or name the OU while joining, with `-OUPath`.

## Join
```
Add-Computer -DomainName harbourline.lab -Credential martin.adm
Restart-Computer
```
Or with the mouse: **System Properties**, **Computer Name**, **Change...**, Domain. In this lab, click **System** in the blue bar of the Remote Desktop window. The computer says "Welcome to the domain", and then it wants a restart.

What happens:

1. In the directory, a **computer account** `WS-30$` is created or filled. The dollar sign at the end marks it as a computer.
2. Computer and domain agree on a long random password. The computer changes it every 30 days by itself.
3. **Domain Admins** becomes a member of the local group Administrators, and **Domain Users** a member of Users.
4. The clock follows the domain from now on.
5. Group Policy arrives.

The local accounts stay. They work as before.

## Sign in
On the sign-in screen, people of the domain can write their name in three ways:

| Form | Example |
|---|---|
| Name only | `mary.oakley` |
| Down-level name | `HARBOURLINE\mary.oakley` |
| User principal name (UPN) | `mary.oakley@harbourline.lab` |

For a **local** account, write the name of the computer in front: `WS-30\mary`, or short `.\mary`.

## Who may add computers?
By default, **every user** may join up to **10** computers to the domain. The number is an attribute of the domain: `ms-DS-MachineAccountQuota`. It was meant to save work in 2000. Today it helps attackers: with any stolen account they can create computer accounts, whose password they know. Several known attacks need exactly that. So set it to 0, and give the right to the IT team only.

```
Get-ADObject "DC=harbourline,DC=lab" -Properties ms-DS-MachineAccountQuota
Set-ADDomain harbourline.lab -Replace @{"ms-DS-MachineAccountQuota"="0"}
```
A new computer account writes event **4741** into the Security log of the domain controller.

## The secure channel
The computer uses its password to open a **secure channel** to a domain controller. Through it go sign-ins and policies. If the two sides know different passwords, you read:

```
The trust relationship between this workstation and the primary domain failed.
```

| Reason | Example |
|---|---|
| Old state came back | A snapshot or a backup image from two months ago was restored |
| The account was reset | **Reset Account** in the console, or a new computer with the same name |
| The account was deleted | Somebody cleaned up too well |

```
Test-ComputerSecureChannel                              # True or False
Test-ComputerSecureChannel -Repair -Credential martin.adm
```
Nobody from the domain can sign in at that moment, so you need a **local administrator** to repair it. That is one reason why every computer should have one with a good, unique password. Later you meet LAPS, which looks after it.

Many people leave the domain and join again instead. This works, too, but it takes two restarts. If the account is deleted by mistake, there is no other way.

## Walkthrough
1. WS-30: `Get-DnsClientServerAddress`: 192.0.2.53
2. `Set-DnsClientServerAddress -InterfaceAlias Ethernet -ServerAddresses 10.20.4.5`
3. `nltest /dsgetdc:harbourline.lab`: DC01
4. DC01: `New-ADComputer WS-30 -Path "OU=Workstations,OU=Harbourline,DC=harbourline,DC=lab"`
5. WS-30: `Add-Computer -DomainName harbourline.lab -Credential martin.adm`
6. `Restart-Computer`
7. Sign in as mary.oakley
8. `Get-LocalGroupMember Administrators`: Domain Admins
9. DC01: `Get-ADObject "DC=harbourline,DC=lab" -Properties ms-DS-MachineAccountQuota`: 10
10. `Set-ADDomain harbourline.lab -Replace @{"ms-DS-MachineAccountQuota"="0"}`
11. Users and Computers, Workstations, right-click WS-30, Reset Account
12. WS-30: sign out, sign in as `WS-30\mary`, `Test-ComputerSecureChannel`: False
13. `Test-ComputerSecureChannel -Repair -Credential martin.adm`

## Further reading
- [Add-Computer](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/add-computer)
- [Test-ComputerSecureChannel](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/test-computersecurechannel)
- [Default limit to the number of workstations a user can join to the domain](https://learn.microsoft.com/en-us/troubleshoot/windows-server/active-directory/default-workstation-numbers-join-domain)
