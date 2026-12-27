# File shares and permissions

## What you'll learn
- The two locks on a shared folder
- How to work out what somebody can really do
- How to build a clean share with groups
- How to find shares that are too open

## Two locks
A folder that others can reach over the network has two lists of permissions:

| | Share permission | NTFS permission |
|---|---|---|
| Belongs to | The share, the door from the network | The folder and every file in it |
| Counts | Only over the network | Always |
| Levels | Read, Change, Full Control | About 14 single rights, grouped as Read, Modify, Full control ... |
| Can differ for each file | No | Yes |
| Shown by | `Get-SmbShareAccess` | `icacls`, `Get-Acl` |

**Over the network both must allow it. The stricter one wins.**

Work it out in three steps:

1. Share permission: collect the entries of all groups of the user. The largest one counts.
2. NTFS: the same.
3. Take the **smaller** of the two results.

| Share | NTFS | Over the network |
|---|---|---|
| Read | Modify | **Read** |
| Change | Read | **Read** |
| Full Control | Modify | Modify |
| Change | no entry | **Nothing** |

An explicit **Deny** in one of the lists beats the Allow entries.

## Keep one lock simple
Two complicated lists are a nightmare. So nearly everybody does this:

- Share permission: `Authenticated Users: Change`, and `Administrators: Full`. Always the same.
- All real decisions are made with **NTFS**, with domain local groups (AGDLP).

Avoid `Everyone`. And avoid Full Control for users: with it they can change the permissions themselves.

## Look at a share
```
Get-SmbShare
Get-SmbShareAccess Finance
icacls D:\Shares\Finance
```
How to read a line of `icacls`:

```
HARBOURLINE\DL-Finance-Read:(OI)(CI)(RX)
```

| Part | Means |
|---|---|
| `(OI)` | Files inside inherit this entry |
| `(CI)` | Folders inside inherit this entry |
| `(I)` | This entry itself is inherited from above |
| `(RX)` | Read and execute. `(M)` is Modify, `(F)` is Full control |

In the window **Shared Folders** (`fsmgmt.msc`), open the **Properties** of a share. You find both lists on the tabs **Share Permissions** and **Security**, and the tab **Effective Access** works out the result for one person. On a real server, Effective Access is behind the button Advanced on the tab Security, and it looks only at NTFS unless you ask it to include the share.

## Repair a share permission
```
Grant-SmbShareAccess Reports -AccountName "Authenticated Users" -AccessRight Change
Revoke-SmbShareAccess Reports -AccountName Everyone
```

## Build one
A clean share for one department, from the group to the test:

```
New-ADGroup DL-Legal-Modify -GroupScope DomainLocal -Path "OU=Groups,OU=Harbourline,DC=harbourline,DC=lab"
Add-ADGroupMember DL-Legal-Modify -Members diana.frost

New-Item -ItemType Directory D:\Shares\Legal
icacls D:\Shares\Legal /inheritance:r /grant "Administrators:(OI)(CI)F" "SYSTEM:(OI)(CI)F" "HARBOURLINE\DL-Legal-Modify:(OI)(CI)M"

New-SmbShare Legal -Path D:\Shares\Legal -ChangeAccess "Authenticated Users" -FullAccess Administrators
```
`/inheritance:r` removes the inherited entries. Without it, the folder keeps `Users: Read` from the folder above, and everybody can look inside. For a complete AGDLP you would put a global group GG-Legal between Diana and the right. For one person it is fine to add it later.

**Modify** is enough for work. It does not allow changing the permissions.

## Connect it
```
dir \\files01\Reports
net use R: \\files01\Reports
```
Good to know: users see only an error if they may not open a folder. With **access-based enumeration** they do not even see folders that they cannot open.

## Shares that are too open
The first thing that a tester, or an attacker, does with any account of the domain: list all shares and try to open them. Often there is an old exchange folder with passport scans, salaries and password lists.

```
net view \\files01
Get-SmbShare | ForEach-Object { Get-SmbShareAccess $_.Name } | Where-Object AccountName -eq Everyone
```
Look for `Everyone`, `Authenticated Users`, `Domain Users` and `Users` with more than Read in the NTFS list. A name that ends with `$` is only hidden from the list, not protected. `C$` and `ADMIN$` exist on every Windows computer, for administrators.

Give every share an owner. A share that nobody answers for gets closed. If somebody calls, you have found the owner.

## Walkthrough
1. `Get-SmbShare Finance`: D:\Shares\Finance
2. `Get-SmbShareAccess Finance`: Change
3. `icacls D:\Shares\Finance`: DL-Finance-Read
4. Properties of Finance, Effective Access, jason.cole: read
5. Reports: share Read, NTFS Modify: share
6. `Grant-SmbShareAccess Reports -AccountName "Authenticated Users" -AccessRight Change`
7. WS-12: `"All ships in time" > \\files01\Reports\november.txt`
8. `New-ADGroup DL-Legal-Modify -GroupScope DomainLocal ...`, `Add-ADGroupMember ...`
9. `New-Item`, then `icacls ... /inheritance:r /grant ...`
10. `New-SmbShare Legal -Path D:\Shares\Legal -ChangeAccess "Authenticated Users"`
11. `Get-SmbShareAccess Transfer`: Everyone, Full
12. `Remove-SmbShare Transfer`

## Further reading
- [icacls](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/icacls)
- [New-SmbShare](https://learn.microsoft.com/en-us/powershell/module/smbshare/new-smbshare)
- [Access control overview](https://learn.microsoft.com/en-us/windows/security/identity-protection/access-control/access-control)
