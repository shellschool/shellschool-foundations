# NTFS permissions and shares

## What you'll learn
- How to read an access control list
- How inheritance works, and how to interrupt it
- How to give and take rights
- How shares and permissions work together

## The access control list
Linux has three sets of rights: owner, group, others. NTFS has a list, as long as you like. Each file and folder has an **ACL**, an access control list, and each line in it is an **ACE**, an entry: who, allowed or denied, what.

```
PS C:\> icacls C:\Data\Payroll
C:\Data\Payroll BUILTIN\Administrators:(I)(OI)(CI)(F)
                NT AUTHORITY\SYSTEM:(I)(OI)(CI)(F)
                BUILTIN\Users:(I)(OI)(CI)(RX)
```

| Right | Means |
|---|---|
| `F` | Full control: everything, also changing the rights |
| `M` | Modify: read, write, delete |
| `RX` | Read and run |
| `R` | Read |
| `W` | Write |

| Mark | Means |
|---|---|
| `(I)` | **Inherited** from the folder above |
| `(OI)` | Object Inherit: files in here get it, too |
| `(CI)` | Container Inherit: folders in here get it, too |
| `(IO)` | Inherit Only: not for this folder itself |
| `(DENY)` | Forbids instead of allowing |

`Get-Acl C:\Data\Payroll | Format-List` shows the same with whole words, and the owner. In the file window it is under Properties.

**A new folder at the top of C: is open.** By default, every user can read it, and signed-in users can even change files in it. Many companies have found their secrets there.

## Who wins?
1. A direct **Deny**
2. A direct Allow
3. An inherited Deny
4. An inherited Allow

What nobody allows is forbidden. If a person is in several groups, the rights are added up, but a Deny takes away. Use Deny only when there is no other way.

## Inheritance
Rights flow from a folder to everything in it. That is comfortable, until one folder has to be different. Then you cut it off:

| Command | Does |
|---|---|
| `icacls path /inheritance:d` | Cuts, and copies the current entries |
| `icacls path /inheritance:r` | Cuts, and removes the inherited entries. Careful: you can lock yourself out |
| `icacls path /inheritance:e` | Connects again |
| `icacls path /reset` | Back to only inherited rights |

## Give and take
```
icacls C:\Data\Payroll /grant "Payroll:(OI)(CI)M"
icacls C:\Data\Payroll /remove Users
icacls C:\Data\Payroll /deny "owen:R"
```
In PowerShell, put the entry in **quotes**. Otherwise PowerShell tries to run what is in the brackets.

`/t` does it for everything inside. `/grant:r` replaces old entries of the same person instead of adding to them.

**Rights for groups, not for people.** When somebody changes the department, you change one group, not five hundred folders.

## The owner
Every file has an **owner**. The owner may always change the permissions, even with no other right. An administrator can take over the ownership. That is the way into a folder that nobody can open any more:

```
takeown /f C:\Data\Archive /r /d y
icacls C:\Data\Archive /grant "mary:(OI)(CI)F" /t
```
First owner, then rights, then open. It leaves traces, and that is good.

## Shares
A **share** makes a folder available on the network, as `\\WS-12\Timetables`. The protocol is **SMB**, on port 445.

| Command | Does |
|---|---|
| `Get-SmbShare` | Lists the shares |
| `New-SmbShare Timetables C:\Data\Timetables -ReadAccess Users` | Makes one |
| `Get-SmbShareAccess Scans` | Who may use it? |
| `Remove-SmbShare Scans` | Ends it. The files stay |

A share has its own, simpler rights: Read, Change, Full. Over the network, **both** are checked, and the stricter one counts:

| Share | Folder | Over the network | At the computer |
|---|---|---|---|
| Full | Read | Read | Read |
| Read | Modify | Read | Modify |
| Change | nothing | nothing | nothing |

Names with a `$` at the end are hidden. `C$` and `ADMIN$` exist on every Windows, for administrators. Attackers with stolen administrator accounts use them to move from computer to computer.

## The dangerous combination
Look for files that **a strong account runs and a weak account can change**: scripts of scheduled tasks, programs of services, folders in the search path. One added line is enough. This is one of the most common ways to get more rights on a Windows computer.

```
Get-ChildItem C:\Tools | Get-Acl | Format-List Path, AccessToString
```
Everyone, Users or Authenticated Users with `M`, `W` or `F` is the alarm.

## Walkthrough
1. Normal window: `Get-Content C:\Data\Payroll\bonus.txt`
2. `icacls C:\Data\Payroll`: Users have RX
3. `(I)` means inherited
4. Administrator: `New-LocalGroup Payroll`, `Add-LocalGroupMember Payroll paige`
5. `icacls C:\Data\Payroll /inheritance:d`
6. `icacls C:\Data\Payroll /grant "Payroll:(OI)(CI)M"`, `icacls C:\Data\Payroll /remove Users "Authenticated Users"`
7. Normal window: `Get-Content C:\Data\Payroll\bonus.txt` is denied
8. `icacls C:\Data\Plans\new-berth.txt`: owen has DENY
9. `takeown /f C:\Data\Archive /r /d y`, `icacls C:\Data\Archive /grant "mary:(OI)(CI)F" /t`, `Get-Content C:\Data\Archive\contracts-2019.txt`
10. `Get-SmbShare`: C$
11. The stricter one counts: Read
12. `New-SmbShare Timetables C:\Data\Timetables -ReadAccess Users`
13. `Get-ChildItem C:\Tools | Get-Acl | Format-List Path, AccessToString`: backup.cmd
14. `icacls C:\Tools\backup.cmd /remove Everyone`

## Further reading
- [icacls](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/icacls)
- [Access control lists](https://learn.microsoft.com/en-us/windows/win32/secauthz/access-control-lists)
- [CWE-732: Incorrect Permission Assignment](https://cwe.mitre.org/data/definitions/732.html)
