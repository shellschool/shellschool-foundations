# Reports and bulk changes with PowerShell

## What you'll learn
- How to ask the directory precise questions
- How to turn the answers into reports
- How to change many accounts without a disaster
- How to bring back a deleted object

## The commands
All commands of the module follow the same pattern: a verb, a hyphen, and a noun that begins with `AD`.

| | User | Computer | Group | OU | Anything |
|---|---|---|---|---|---|
| Find | `Get-ADUser` | `Get-ADComputer` | `Get-ADGroup` | `Get-ADOrganizationalUnit` | `Get-ADObject` |
| Make | `New-ADUser` | `New-ADComputer` | `New-ADGroup` | `New-ADOrganizationalUnit` | `New-ADObject` |
| Change | `Set-ADUser` | `Set-ADComputer` | `Set-ADGroup` | `Set-ADOrganizationalUnit` | `Set-ADObject` |
| Delete | `Remove-ADUser` | `Remove-ADComputer` | `Remove-ADGroup` | `Remove-ADOrganizationalUnit` | `Remove-ADObject` |

Everybody in the domain may use the Get commands, because everybody may read most of the directory. Attackers know that, too.

## Filter
The filter is a small language of its own. Put it into single quotes, and the values into double quotes:

```
Get-ADUser -Filter 'Department -eq "Port"'
Get-ADUser -Filter 'Enabled -eq $true -and Title -like "*Clerk"'
Get-ADComputer -Filter 'OperatingSystem -like "Windows 10*"'
```

| Operator | Means |
|---|---|
| `-eq`, `-ne` | equal, not equal |
| `-like` | with the star `*` |
| `-lt`, `-gt`, `-le`, `-ge` | smaller, greater, also for dates |
| `-and`, `-or`, `-not` | connect conditions |

For a date, put it into a variable first:

```
$limit = (Get-Date).AddDays(-90)
Get-ADUser -Filter 'LastLogonDate -lt $limit'
```

`-SearchBase` limits the search to one OU.

There is a second language, the one of LDAP itself. Many tools use it, and it can ask for **missing** values:

```
Get-ADUser -LDAPFilter '(!(telephoneNumber=*))'
Get-ADUser -LDAPFilter '(&(department=Port)(title=*))'
```
`&` means and, `|` means or, `!` means not, and `=*` means: has any value.

**Two rules:**
1. **Filter left.** Let the server search, instead of loading everything and using `Where-Object`.
2. **Ask for the properties.** What is not one of the ten standard attributes must be named with `-Properties`, or it is empty.

## From answer to report
```
Get-ADUser -Filter * -SearchBase $staff -Properties Title, Department |
  Select-Object Name, Title, Department |
  Sort-Object Department, Name |
  Export-Csv C:\Scripts\staff.csv -NoTypeInformation
```
Group and count:

```
Get-ADUser -Filter 'Department -like "*"' -Properties Department | Group-Object Department
Get-ADUser -Filter * -SearchBase $staff -Properties PasswordLastSet | Sort-Object PasswordLastSet | Select-Object -First 5 Name, PasswordLastSet
```
It helps to keep long names in a variable:

```
$staff = "OU=Staff,OU=Harbourline,DC=harbourline,DC=lab"
```

## Change many, safely
One wrong filter, and 500 people have a new office. So always in three steps:

1. **Look.** Run only the Get part and count the result.
2. **Rehearse.** Add the change with `-WhatIf`.
3. **Do it.** Remove `-WhatIf`.

```
Get-ADUser -Filter 'Department -eq "Port"' | Set-ADUser -Office "Pier 9" -WhatIf
Get-ADUser -Filter 'Department -eq "Port"' | Set-ADUser -Office "Pier 9"
```
For groups, load the members first:

```
Add-ADGroupMember GG-Northport -Members (Get-ADUser -Filter 'Office -eq "Pier 9"')
```
Save the old state before a large change, with `Export-Csv`. Then you can go back.

## Deleted by mistake
Deleted objects are not gone at once. With the **Active Directory Recycle Bin** they stay complete for 180 days, with all attributes and groups.

```
Get-ADObject -Filter 'Name -like "Nancy*"' -IncludeDeletedObjects -Properties LastKnownParent
Get-ADObject -Filter 'Name -like "Nancy*"' -IncludeDeletedObjects | Restore-ADObject
```
The object goes back to the OU where it was. If the OU is deleted as well, restore the OU first.

The recycle bin is **not** switched on in a new domain. Do it once, and you cannot take it back:

```
Enable-ADOptionalFeature 'Recycle Bin Feature' -Scope ForestOrConfigurationSet -Target harbourline.lab
```
A user who was deleted and made again with the same name is not the same: she has a new SID, and none of the old rights. So restore, do not make again.

## A script
What you do every week belongs into a file with the ending `.ps1`:

```
Set-Content C:\Scripts\report.ps1 '(Search-ADAccount -AccountDisabled).Count | Out-File C:\Scripts\report.txt'
C:\Scripts\report.ps1
```
Notice the single quotes: PowerShell must not run the inner line already while it writes the file. With the Task Scheduler, the report comes by itself every Monday. The account of the task needs only the right to read.

Never write a password into a script.

## Walkthrough
1. `(Get-ADUser -Filter 'Enabled -eq $true').Count`: 24
2. `Get-ADUser -Filter 'Department -like "*"' -Properties Department | Group-Object Department`: Port
3. `Get-ADComputer -Filter 'OperatingSystem -like "Windows 10*"'`: NP-05
4. `Get-ADUser -LDAPFilter '(!(telephoneNumber=*))' -SearchBase $staff`: megan.fisher
5. Sort by PasswordLastSet: mary.oakley
6. `... | Export-Csv C:\Scripts\staff.csv -NoTypeInformation`
7. `Get-ADUser -Filter 'Department -eq "Port"' | Set-ADUser -Office "Pier 9" -WhatIf`
8. The same without `-WhatIf`
9. `Add-ADGroupMember GG-Northport -Members (Get-ADUser -Filter 'Office -eq "Pier 9"')`
10. `Get-ADObject ... -IncludeDeletedObjects -Properties LastKnownParent`: Operations
11. `... | Restore-ADObject`
12. `Set-Content C:\Scripts\report.ps1 '...'`, then `C:\Scripts\report.ps1`

## Further reading
- [about_ActiveDirectory_Filter](https://learn.microsoft.com/en-us/previous-versions/windows/server/hh531527(v=ws.10))
- [The module ActiveDirectory](https://learn.microsoft.com/en-us/powershell/module/activedirectory/)
- [RFC 4515, LDAP search filters](https://www.rfc-editor.org/rfc/rfc4515)
