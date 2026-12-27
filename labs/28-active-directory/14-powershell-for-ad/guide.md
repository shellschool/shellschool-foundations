# Good questions
## on > Filter
Start with a simple count. The filter runs on the server, and `$true` is a value of PowerShell.
? `Get-ADUser` with a filter for Enabled.
? Put it into brackets and add `.Count`.
? `(Get-ADUser -Filter 'Enabled -eq $true').Count` gives **24**.
! (Get-ADUser -Filter 'Enabled -eq $true').Count
~ cmd /enabled -eq true/i: It needs the dollar sign: `$true`.
~ ans 27: That is all accounts. Guest, krbtgt and Helen Shaw are disabled.
## dept > From answer to report
Group-Object makes piles of equal values and counts them. But Department is not one of the ten standard attributes, so you must ask for it.
? `Get-ADUser -Filter 'Department -like "*"' -Properties Department`
? Send it to `Group-Object Department`.
? **Port** has six people.
! Get-ADUser -Filter 'Department -like "*"' -Properties Department | Group-Object Department
~ if typed(/group-object department/i) && !typed(/-properties/i): One pile without a name? Department was not loaded. Add `-Properties Department`.
## old > Filter
Windows 10 has had no free security updates since October 2025. With one line you find every such computer in the company, and then you can ask what it is still used for.
? The attribute is called OperatingSystem.
? Use `-like` with a star at the end.
? `Get-ADComputer -Filter 'OperatingSystem -like "Windows 10*"'` finds **NP-05**.
! Get-ADComputer -Filter 'OperatingSystem -like "Windows 10*"' -Properties OperatingSystem, Description
~ cmd /-eq "Windows 10"/i: The value is Windows 10 Pro. Use `-like "Windows 10*"`.
## phone > Filter
The normal filter is not good at finding nothing. The LDAP filter can do it: an exclamation mark for not, and `=*` for any value.
? In LDAP the attribute is called `telephoneNumber`.
? Search only below Staff, because service accounts have no telephone either.
? `Get-ADUser -LDAPFilter '(!(telephoneNumber=*))' -SearchBase "OU=Staff,OU=Harbourline,DC=harbourline,DC=lab"` finds **megan.fisher**.
! Get-ADUser -LDAPFilter '(!(telephoneNumber=*))' -SearchBase "OU=Staff,OU=Harbourline,DC=harbourline,DC=lab"
~ ans svc-sql: This is not a person. Limit the search with `-SearchBase` to the OU Staff.
## pw > From answer to report
Sorting by a date puts the oldest first. The same line works for the last sign-in or the day of creation.
? Ask for `-Properties PasswordLastSet`, below Staff.
? Send it to `Sort-Object PasswordLastSet`, then `Select-Object -First 1`.
? It is **mary.oakley**.
! Get-ADUser -Filter * -SearchBase "OU=Staff,OU=Harbourline,DC=harbourline,DC=lab" -Properties PasswordLastSet | Sort-Object PasswordLastSet | Select-Object -First 3 SamAccountName, PasswordLastSet
~ ans svc-sql: A service account. The question is about the OU Staff.
# A report
## csv > From answer to report
The management opens it in a spreadsheet. Export-Csv writes one column for each property, so choose them before with Select-Object.
? Four steps in one line: get, select, sort if you like, export.
? Title and Department need `-Properties`.
? `Get-ADUser -Filter * -SearchBase "OU=Staff,OU=Harbourline,DC=harbourline,DC=lab" -Properties Title, Department | Select-Object Name, Title, Department | Export-Csv C:\Scripts\staff.csv -NoTypeInformation`
! Get-ADUser -Filter * -SearchBase "OU=Staff,OU=Harbourline,DC=harbourline,DC=lab" -Properties Title, Department | Select-Object Name, Title, Department | Export-Csv C:\Scripts\staff.csv -NoTypeInformation
~ if wexists(C:\Scripts\staff.csv) && !wLike(C:\Scripts\staff.csv, /Payroll Clerk/): The column Title is empty. Add `-Properties Title, Department` to `Get-ADUser`.
~ cmd /format-table.*export-csv/i: Format-Table is only for the screen. Use `Select-Object` before `Export-Csv`.
# Six people at once
## whatif > Change many, safely
A rehearsal costs nothing. Read the names in the output: are these the six people from the port, and nobody else?
? Get the people with a filter, and send them to `Set-ADUser`.
? Add `-WhatIf` at the end.
? `Get-ADUser -Filter 'Department -eq "Port"' | Set-ADUser -Office "Pier 9" -WhatIf`
! Get-ADUser -Filter 'Department -eq "Port"' | Set-ADUser -Office "Pier 9" -WhatIf
~ if adis(owen.price, Office, Pier 9) && !typed(/-whatif/i): You have done it without a rehearsal. This time it went well. Type it once with `-WhatIf` as well.
## move > Change many, safely
The same line without the last word. Press the arrow key up, and delete `-WhatIf`.
? `Get-ADUser -Filter 'Department -eq "Port"' | Set-ADUser -Office "Pier 9"`
? Check it: `Get-ADUser -Filter 'Office -eq "Pier 9"' | Select-Object Name`
! Get-ADUser -Filter 'Department -eq "Port"' | Set-ADUser -Office "Pier 9"
~ if adis(chloe.ward, Office, Pier 9): Chloe is in Sales. Your filter was too wide. Set her office back to Northport.
## group > Change many, safely
`Add-ADGroupMember` wants a list of members. The brackets run the search first and put its result into this place.
? The members come from `Get-ADUser -Filter 'Office -eq "Pier 9"'`.
? Write this search in round brackets behind `-Members`.
? `Add-ADGroupMember GG-Northport -Members (Get-ADUser -Filter 'Office -eq "Pier 9"')`
! Add-ADGroupMember GG-Northport -Members (Get-ADUser -Filter 'Office -eq "Pier 9"')
# Where is Nancy?
## gone > Deleted by mistake
Somebody has cleaned up a little too well. Do not create a new Nancy: she would have none of her rights. Deleted objects can be found with one more option.
? `Get-ADObject` with `-IncludeDeletedObjects`. The name begins with Nancy.
? Add `-Properties LastKnownParent`.
? `Get-ADObject -Filter 'Name -like "Nancy*"' -IncludeDeletedObjects -Properties LastKnownParent` says **Operations**.
! Get-ADObject -Filter 'Name -like "Nancy*"' -IncludeDeletedObjects -Properties LastKnownParent
~ cmd /^get-aduser nancy/i: She is not a user any more, only a deleted object. Use `Get-ADObject` with `-IncludeDeletedObjects`.
~ ans deleted objects: That is where she is now. Where was she before? Ask for LastKnownParent.
## back > Deleted by mistake
The recycle bin was switched on last year. Without it, you would now need the backup of a domain controller and a long evening.
? Use the same search, without LastKnownParent.
? Send the result to `Restore-ADObject`.
? `Get-ADObject -Filter 'Name -like "Nancy*"' -IncludeDeletedObjects | Restore-ADObject`
! Get-ADObject -Filter 'Name -like "Nancy*"' -IncludeDeletedObjects | Restore-ADObject
~ cmd /^new-aduser/i: A new account has a new SID, and no rights at all. Restore the old one.
# Every Monday
## script > A script
The auditor wants this number every week. Write it down once, and then the computer can do it.
? The line inside the script: `(Search-ADAccount -AccountDisabled).Count | Out-File C:\Scripts\report.txt`
? Write it into the file with `Set-Content`, or with the Editor. Use single quotes around the line.
? `Set-Content C:\Scripts\report.ps1 '(Search-ADAccount -AccountDisabled).Count | Out-File C:\Scripts\report.txt'`, then `C:\Scripts\report.ps1`
! Set-Content C:\Scripts\report.ps1 '(Search-ADAccount -AccountDisabled).Count | Out-File C:\Scripts\report.txt'
! C:\Scripts\report.ps1
~ if wexists(C:\Scripts\report.ps1) && !wexists(C:\Scripts\report.txt): The script is written. Now run it: `C:\Scripts\report.ps1`
~ cmd /set-content \S+ "/i: With double quotes, PowerShell may calculate the inner part at once. Use single quotes.
