# Reports and bulk changes with PowerShell

The console is good for one person. For fifty you need PowerShell. Ask precise questions, write reports, change many accounts safely, and bring back somebody who was deleted by mistake.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/28-active-directory/14-powershell-for-ad) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Good questions

### 1. How many user accounts are enabled in the whole domain?

Start with a simple count. The filter runs on the server, and `$true` is a value of PowerShell.

- `Get-ADUser` with a filter for Enabled.
- Put it into brackets and add `.Count`.

**Answer:** `24`

### 2. Which department has the most people?

Group-Object makes piles of equal values and counts them. But Department is not one of the ten standard attributes, so you must ask for it.

- `Get-ADUser -Filter 'Department -like "*"' -Properties Department`
- Send it to `Group-Object Department`.

**Answer:** `port`

### 3. One computer still runs Windows 10. What is its name?

Windows 10 has had no free security updates since October 2025. With one line you find every such computer in the company, and then you can ask what it is still used for.

- The attribute is called OperatingSystem.
- Use `-like` with a star at the end.

**Answer:** `np-05`

### 4. Somebody in the OU `Staff` has **no telephone number** in the directory. Who?

The normal filter is not good at finding nothing. The LDAP filter can do it: an exclamation mark for not, and `=*` for any value.

- In LDAP the attribute is called `telephoneNumber`.
- Search only below Staff, because service accounts have no telephone either.

**Answer:** `megan.fisher`

### 5. Whose password in the OU `Staff` is the oldest?

Sorting by a date puts the oldest first. The same line works for the last sign-in or the day of creation.

- Ask for `-Properties PasswordLastSet`, below Staff.
- Send it to `Sort-Object PasswordLastSet`, then `Select-Object -First 1`.

**Answer:** `mary.oakley`

## A report

### 6. Write a list of all staff with Name, Title and Department into `C:\Scripts\staff.csv`

The management opens it in a spreadsheet. Export-Csv writes one column for each property, so choose them before with Select-Object.

```
Get-ADUser -Filter * -SearchBase "OU=Staff,OU=Harbourline,DC=harbourline,DC=lab" -Properties Title, Department | Select-Object Name, Title, Department | Export-Csv C:\Scripts\staff.csv -NoTypeInformation
```

## Six people at once

### 7. The port moves. All people of the department `Port` get the office `Pier 9`. Try the command with `-WhatIf` first

A rehearsal costs nothing. Read the names in the output: are these the six people from the port, and nobody else?

```
Get-ADUser -Filter 'Department -eq "Port"' | Set-ADUser -Office "Pier 9" -WhatIf
```

### 8. Now really: set the office of everybody in `Port` to `Pier 9`

The same line without the last word. Press the arrow key up, and delete `-WhatIf`.

```
Get-ADUser -Filter 'Department -eq "Port"' | Set-ADUser -Office "Pier 9"
```

### 9. Put everybody whose office is `Pier 9` into the group `GG-Northport`

`Add-ADGroupMember` wants a list of members. The brackets run the search first and put its result into this place.

```
Add-ADGroupMember GG-Northport -Members (Get-ADUser -Filter 'Office -eq "Pier 9"')
```

## Where is Nancy?

### 10. Now Nancy. Look into the recycle bin of the directory. In which OU was she? Write its name

Somebody has cleaned up a little too well. Do not create a new Nancy: she would have none of her rights. Deleted objects can be found with one more option.

- `Get-ADObject` with `-IncludeDeletedObjects`. The name begins with Nancy.
- Add `-Properties LastKnownParent`.

**Answer:** `operations`

### 11. Bring her back

The recycle bin was switched on last year. Without it, you would now need the backup of a domain controller and a long evening.

```
Get-ADObject -Filter 'Name -like "Nancy*"' -IncludeDeletedObjects | Restore-ADObject
```

## Every Monday

### 12. Write the script `C:\Scripts\report.ps1`. It writes the **number of disabled accounts** into `C:\Scripts\report.txt`. Then run it

The auditor wants this number every week. Write it down once, and then the computer can do it.

```
Set-Content C:\Scripts\report.ps1 '(Search-ADAccount -AccountDisabled).Count | Out-File C:\Scripts\report.txt'
C:\Scripts\report.ps1
```
