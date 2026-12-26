# Users, groups and UAC

## What you'll learn
- How accounts, groups and SIDs belong together
- What User Account Control really does
- How to create, limit and disable accounts
- How to set rules for passwords

## Accounts
A **local account** exists only on this computer. In a company, most people use a **domain account** that is stored on a central server. That comes in the module about Active Directory.

| Built-in account | For |
|---|---|
| Administrator | Full rights. Disabled on modern Windows, and that is good |
| Guest | Disabled as well |
| DefaultAccount, WDAGUtilityAccount | Used by Windows itself |

| Command | Does |
|---|---|
| `Get-LocalUser` | Lists the accounts |
| `Get-LocalUser mira \| Format-List *` | Everything: last sign-in, age of the password, SID |
| `net user mira` | The classic view of the same |

## The SID
Windows does not work with names, but with a **SID**, a security identifier:

```
S-1-5-21-2841170911-3310021154-1190427764-1001
```
The long middle part belongs to the computer. The last part is the **RID**, the number of the account.

| RID or SID | Always is |
|---|---|
| ...-500 | The built-in Administrator, even if it was renamed |
| ...-501 | Guest |
| ...-1000 and up | Accounts that people made |
| S-1-5-18 | SYSTEM |
| S-1-5-32-544 | The group Administrators |
| S-1-1-0 | Everyone |

If you delete an account and make a new one with the same name, it has another SID. The rights of the old one are lost. So **disable first, delete later**.

## Groups
Rights are given to **groups**, people become members.

| Group | May |
|---|---|
| Administrators | Everything |
| Users | Work, but not change the system |
| Remote Desktop Users | Sign in from another computer |
| Backup Operators | Read every file, in spite of its permissions. Powerful! |
| Event Log Readers | Read the logs |

```
Get-LocalGroupMember Administrators
Add-LocalGroupMember Users lena
Remove-LocalGroupMember Administrators svcprint
```
Look at Administrators often. The list should be short, and you should be able to explain each name on it.

## User Account Control
When an administrator signs in, Windows makes two **tokens**. A token is like a badge: it holds the SID, the groups and the privileges.

| Token | Used for |
|---|---|
| The small one | Everything by default. The group Administrators is in it, but "used for deny only": it can only forbid, not allow |
| The full one | Programs that you started with "Run as administrator" and confirmed |

The question "Do you want to allow this app to make changes?" is **UAC**. It is not a wall against experts, and there are ways around it. But it stops programs from using the full rights in silence. Say Yes only if you have just started something yourself. Look at the publisher in the window.

The best protection is a second account: an ordinary one for daily work, and an administrator only for administration.

**Privileges** are special rights of a token. `whoami /priv` lists them.

| Privilege | Allows |
|---|---|
| SeDebugPrivilege | Look into other processes, also those of the system |
| SeBackupPrivilege | Read every file |
| SeTakeOwnershipPrivilege | Become owner of everything |
| SeImpersonatePrivilege | Act as somebody who connects to you |
| SeShutdownPrivilege | Switch the computer off |

"Disabled" in this list means: the program has it, but must switch it on first.

## Create an account
```
$p = Read-Host -AsSecureString
New-LocalUser lena -Password $p -FullName "Lena Brandt"
Add-LocalGroupMember Users lena
```
`-AsSecureString` hides the password while you type, and it does not end up in the history. Never write a password directly into a command.

`New-LocalUser` does not put the account into any group. Without the group Users, Lena could not even sign in properly.

| Command | Does |
|---|---|
| `Disable-LocalUser marcus` | Switches it off, keeps everything |
| `Enable-LocalUser marcus` | Switches it on again |
| `Set-LocalUser priya -Password $p` | A new password |
| `Remove-LocalUser marcus` | Deletes it for good |

## Rules for passwords
`net accounts` shows and changes the rules of the computer.

```
net accounts
net accounts /minpwlen:12
net accounts /lockoutthreshold:10
net accounts /lockoutduration:15 /lockoutwindow:15
```

| Rule | A good value |
|---|---|
| Minimum length | 12 or more |
| Lockout threshold | About 10. Never means: guess for ever |
| Lockout duration | 15 minutes |
| Maximum age | The new advice: no forced change without a reason |

New rules hold for new passwords. The old ones stay until they are changed.

Every change of an account writes an event into the Security log: 4720 (created), 4725 (disabled), 4732 (added to a group). You will read them soon.

## Walkthrough
1. `(Get-LocalUser | Where-Object Enabled).Count`: 4
2. `Get-LocalUser | Select-Object Name, Enabled, LastLogon`: marcus
3. `(Get-LocalUser mira).SID`: 1001
4. `Get-LocalGroupMember Administrators`: svcprint
5. Normal window: `whoami /groups`: Group used for deny only
6. Administrator window: `whoami /priv`: SeDebugPrivilege
7. `$p = Read-Host -AsSecureString`, `New-LocalUser lena -Password $p -FullName "Lena Brandt"`
8. `Add-LocalGroupMember Users lena`
9. `Disable-LocalUser marcus`
10. `Remove-LocalGroupMember Administrators svcprint`, `Disable-LocalUser svcprint`
11. `Set-LocalUser priya -Password $p`
12. `net accounts /minpwlen:12`
13. `net accounts /lockoutthreshold:10`

## Further reading
- [How User Account Control works](https://learn.microsoft.com/en-us/windows/security/application-security/application-control/user-account-control/how-it-works)
- [Well-known SIDs](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/manage/understand-security-identifiers)
- [NIST SP 800-63B, passwords](https://pages.nist.gov/800-63-4/sp800-63b.html)
