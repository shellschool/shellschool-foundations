# Service accounts and gMSA

## What you'll learn
- Which accounts a Windows service can use
- Why service accounts are a favourite target
- What a group managed service account is
- How to move a service to one

## Who does the work at night?
Nobody is signed in at three in the morning, but the backup runs. Every **service** runs under an account, and this account decides what the service may do.

| Account | Is | On the network it is |
|---|---|---|
| `LocalSystem` | Everything on this computer | The computer account, `FILES01$` |
| `NT AUTHORITY\NetworkService` | A small local account | The computer account |
| `NT AUTHORITY\LocalService` | A small local account | Nobody |
| A **service account** of the domain | What you allow | Itself |
| A **gMSA** | What you allow, with a managed password | Itself |

```
Get-CimInstance Win32_Service | Select-Object Name, StartName, State
```
In the window Services it is the column **Log On As**.

A service should never run under the account of a person. She changes her password, and the service stops. She leaves, and nobody dares to disable her account.

## Why they are a problem
Ordinary service accounts are made by hand, and they age badly:

| Habit | Danger |
|---|---|
| The password never expires | A password from 2019 is still valid |
| Several people know it | Also those who left |
| It is written in scripts | Everybody who reads the script has it |
| Domain Admins, because it was easier | One stolen password is the whole company |
| It has an SPN | Its password can be guessed offline |

The last line needs an explanation. Any user of the domain may ask for a **service ticket** for any SPN. The ticket is encrypted with a key that is made from the password of the service account. An attacker takes the ticket home and tries millions of passwords, without one failed sign-in on your side. This is called **Kerberoasting**. A password that a human has invented often falls. A random one with 25 or more characters does not.

So look for user accounts with an SPN, and for old passwords:

```
Get-ADUser -Filter 'ServicePrincipalName -like "*"' -Properties ServicePrincipalName, PasswordLastSet |
  Select-Object SamAccountName, PasswordLastSet
```
`krbtgt` always appears in this list. That is normal.

## Least power
Write down for each service account: which server, which program, which rights, who is responsible. Then:

- No membership in Domain Admins. A backup needs to read files on one server, for example through the local group **Backup Operators** there.
- **Deny log on locally** and **Deny log on through Remote Desktop Services**, by policy.
- A long random password, or better none that anybody knows.

## Group managed service accounts
A **group managed service account** (gMSA) solves the problem of the password:

- The domain controllers calculate it: 240 random bytes.
- It changes every 30 days.
- Only the computers that you name can fetch it.
- Nobody types it, nobody knows it, and nobody can sign in at a screen with it.

The name ends with a dollar sign: `HARBOURLINE\gmsa-backup$`. The service must support it. Windows services, scheduled tasks, IIS and SQL Server do.

## Step by step
**1. Once per forest: the root key.** The domain controllers calculate all passwords from it. Run the command on a domain controller, because the key service works there. In this lab, FILES01 passes it on.

```
Add-KdsRootKey -EffectiveImmediately
```
In spite of its name, this key counts only after 10 hours, so that all domain controllers have received it. In a test lab people set the start into the past:

```
Add-KdsRootKey -EffectiveTime ((Get-Date).AddHours(-10))
```

**2. Create the account** and say who may fetch the password. A computer account ends with a dollar sign. For several servers, use a group.

```
New-ADServiceAccount gmsa-backup -DNSHostName gmsa-backup.harbourline.lab `
  -PrincipalsAllowedToRetrieveManagedPassword FILES01$
```

**3. On the server: install and test.**

```
Install-ADServiceAccount gmsa-backup
Test-ADServiceAccount gmsa-backup      # True
```

**4. Give the account its rights** on the folders, as with any other account.

**5. Change the service.** In the window Services: Properties, tab Log On, the account with its dollar sign, and both password fields empty. Or:

```
sc.exe config HarbourBackup obj= 'HARBOURLINE\gmsa-backup$' password= ''
Restart-Service HarbourBackup
```
Three traps in the first line: in PowerShell you must write `sc.exe`, because `sc` is a short name for Set-Content. After `obj=` there must be a space. And the name needs **single** quotes, because `$` begins a variable.

**6. Wait** a night, check that the backup has worked, then disable the old account.

Windows Server 2025 brings one more kind, the **delegated managed service account** (dMSA), which can take over the place of an old service account. A weakness in it was published in 2025, so read the current advice of Microsoft before you use it.

## Walkthrough
1. `Get-CimInstance Win32_Service | Select-Object Name, StartName`: svc-backup
2. ShipSyncSrv: jason.cole
3. Spooler: LocalSystem
4. `Remove-ADGroupMember "Domain Admins" -Members svc-backup`
5. `Get-ADUser -Filter 'ServicePrincipalName -like "*"'`: 2 without krbtgt
6. PasswordLastSet: svc-sql
7. `Add-KdsRootKey -EffectiveTime ((Get-Date).AddHours(-10))`
8. `New-ADServiceAccount gmsa-backup -DNSHostName gmsa-backup.harbourline.lab -PrincipalsAllowedToRetrieveManagedPassword FILES01$`
9. `Test-ADServiceAccount gmsa-backup`: True
10. `Install-ADServiceAccount gmsa-backup`
11. `sc.exe config HarbourBackup obj= 'HARBOURLINE\gmsa-backup$' password= ''`, `Restart-Service HarbourBackup`
12. `Disable-ADAccount svc-backup`

## Further reading
- [Group managed service accounts overview](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/manage/group-managed-service-accounts/group-managed-service-accounts/group-managed-service-accounts-overview)
- [Create the KDS root key](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/manage/group-managed-service-accounts/group-managed-service-accounts/create-the-key-distribution-services-kds-root-key)
- [ATT&CK T1558.003, Kerberoasting](https://attack.mitre.org/techniques/T1558/003/)
