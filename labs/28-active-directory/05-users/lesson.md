# User accounts

## What you'll learn
- The names of an account, and its most important settings
- How to create accounts, one by one and from a list
- How to reset, unlock, expire and disable
- How to find accounts that should not be there

## One person, several names
| Name | Example | Rule |
|---|---|---|
| Logon name (`SamAccountName`) | `nora.west` | Unique in the domain, 20 characters or fewer |
| User principal name (UPN) | `nora.west@harbourline.lab` | Unique in the forest, looks like a mail address |
| Full name (`Name`, CN) | `Nora West` | Unique inside one OU |
| Display name | `Nora West` | What colleagues see |
| SID | `S-1-5-21-...-1141` | Made by the domain, never changes |

You can change every name. The SID stays, and all rights hang on it.

## Create an account
In the console: right-click the OU, **New**, **User**. The wizard asks for the names, then for the password.

In PowerShell, read the password first, so that nobody sees it:

```
$p = Read-Host "New password" -AsSecureString
New-ADUser -Name "Nora West" -SamAccountName nora.west `
  -UserPrincipalName nora.west@harbourline.lab `
  -Path "OU=Port,OU=Staff,OU=Harbourline,DC=harbourline,DC=lab" `
  -AccountPassword $p -Enabled $true
```
The sign ` at the end of a line means: the command goes on. You can also write everything in one line.

Two classic mistakes:
- Without `-Path`, the account lands in the container Users.
- Without `-Enabled $true`, the account is switched off. PowerShell does not say a word about it.

If the password is too simple, you see an error, but the account is created all the same. It has no password and is disabled. Set a better password, then use `Enable-ADAccount`.

## Settings of the account
| In the console | In PowerShell | Use it |
|---|---|---|
| User must change password at next logon | `-ChangePasswordAtLogon $true` | After every reset |
| Password never expires | `-PasswordNeverExpires $true` | Not for people |
| Account expires: End of | `Set-ADAccountExpiration` | Contracts with an end |
| Account is disabled | `Disable-ADAccount` | Leavers |

```
Set-ADUser nora.west -Department Port -Title "Crane Operator"
Set-ADAccountExpiration ruth.palmer -DateTime "2027-01-01"
```
The date in PowerShell is the moment when the account ends: 1 January, 00:00. The console asks for the last day instead: "End of 31 December".

## Forgotten and locked
These are two different problems:

| | Forgotten password | Locked account |
|---|---|---|
| Reason | She does not know it | Too many wrong tries |
| Help | `Set-ADAccountPassword -Reset` | `Unlock-ADAccount` |
| Property | | `LockedOut` |

```
Search-ADAccount -LockedOut
Unlock-ADAccount tyler.reed

Set-ADAccountPassword grace.miller -Reset -NewPassword $p
Set-ADUser grace.miller -ChangePasswordAtLogon $true
```
Before you reset a password, **make sure who is asking**. Call back on a number that you know. In several big break-ins, the attackers did not hack anything. They called the help desk.

If an account is locked again after some minutes, look for a device that still tries the old password. The event **4740** on the domain controller contains the name of this computer (Caller Computer Name):

```
(Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4740} -MaxEvents 1).Message
```
If many accounts are locked at once, somebody is guessing.

## When somebody leaves
1. Disable the account on the last day, not some days later.
2. Move it into an OU for leavers.
3. Take it out of its groups, and write down which ones they were.
4. Delete it after some months, when nobody misses anything.

```
Disable-ADAccount ben.foster
Get-ADUser ben.foster | Move-ADObject -TargetPath "OU=Disabled,OU=Harbourline,DC=harbourline,DC=lab"
```
The second line uses the pipeline: `Move-ADObject` needs the distinguished name or the object, not the logon name.

## Clean up
Accounts that nobody uses are the best hiding place for an attacker, because nobody notices a sign-in.

```
Search-ADAccount -AccountInactive -TimeSpan 90 -UsersOnly
Search-ADAccount -PasswordNeverExpires
Search-ADAccount -AccountDisabled
Get-ADUser -Filter 'PasswordNeverExpires -eq $true' -SearchBase "OU=Staff,OU=Harbourline,DC=harbourline,DC=lab"
```
Important: the attribute behind LastLogonDate is copied between the domain controllers only every 9 to 14 days. So it is good for "more than 90 days", but not for "yesterday".

## Many at once
Personnel sends a list, and you do not want to click a hundred times. Every line of the CSV file becomes an object, and `$_.Name` is the value of the column Name:

```
Import-Csv .\interns.csv | ForEach-Object {
  New-ADUser -Name $_.Name -SamAccountName $_.Sam -AccountPassword $p -Enabled $true `
    -Path "OU=Sales,OU=Staff,OU=Harbourline,DC=harbourline,DC=lab"
}
```
Look at the list first, with `Import-Csv` alone. Here all of them get the same first password. In real life each person gets a different one.

## Walkthrough
1. `Search-ADAccount -LockedOut`: tyler.reed
2. `Unlock-ADAccount tyler.reed`
3. `$p = Read-Host "New password" -AsSecureString`, then `New-ADUser ...`
4. `Set-ADUser nora.west -Department Port -Title "Crane Operator"`
5. `Set-ADAccountPassword grace.miller -Reset -NewPassword $p`, `Set-ADUser grace.miller -ChangePasswordAtLogon $true`
6. Remote Desktop: sign in as grace.miller, choose a new password
7. `Set-ADAccountExpiration ruth.palmer -DateTime "2027-01-01"`
8. `Disable-ADAccount ben.foster`, then move him to Disabled
9. `Search-ADAccount -AccountInactive -TimeSpan 90 -UsersOnly`: peter.lane
10. `Search-ADAccount -PasswordNeverExpires`: owen.price
11. `Set-ADUser owen.price -PasswordNeverExpires $false`
12. `Import-Csv ... | ForEach-Object { New-ADUser ... }`

## Further reading
- [New-ADUser](https://learn.microsoft.com/en-us/powershell/module/activedirectory/new-aduser)
- [Search-ADAccount](https://learn.microsoft.com/en-us/powershell/module/activedirectory/search-adaccount)
- [Event 4740: a user account was locked out](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4740)
