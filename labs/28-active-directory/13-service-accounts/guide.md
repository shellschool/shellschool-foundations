# Who works here at night?
## who > Who does the work at night?
This desktop is FILES01. Its services run also when nobody is signed in, each one under some account. The auditor has already told you a name. Check it.
? In the window Services, look at the column **Log On As**.
? `Get-CimInstance Win32_Service | Select-Object Name, StartName`
? It is **svc-backup**.
! Get-CimInstance Win32_Service | Select-Object Name, StartName
~ cmd /^get-service/i: `Get-Service` does not show the account. Use `Get-CimInstance Win32_Service`.
## person > Who does the work at night?
Somebody installed this program in a hurry and typed his own name and password. If he changes his password, the ships get no manifests.
? Look for a name of the form first.last in the same list.
? The service is ShipSyncSrv.
? It is **jason.cole**.
! Get-CimInstance Win32_Service | Where-Object StartName -like 'HARBOURLINE*' | Select-Object Name, StartName
~ ans svc-backup: That is an account for a service. Look for the name of a human being.
## local > Who does the work at night?
The most powerful account on a computer. It needs no password. Every weakness in a service that runs as this account gives the whole computer away.
? The same list, line Spooler.
? It is **LocalSystem**.
! Get-CimInstance Win32_Service | Where-Object Name -eq Spooler | Select-Object Name, StartName
# Too much power
## drop > Least power
The backup reads files on one server. As a Domain Admin it could also delete the domain. Whoever finds this password, perhaps in an old script, owns the company.
? The command is `Remove-ADGroupMember`.
? `Remove-ADGroupMember "Domain Admins" -Members svc-backup`, and confirm with Y.
! Remove-ADGroupMember "Domain Admins" -Members svc-backup
~ if adoff(svc-backup) && admember(Domain Admins, svc-backup): If you disable it now, tonight's backup fails. First take away the power, and disable it at the end.
## spns > Why they are a problem
Everybody in the domain can ask for a ticket for these accounts and try to guess the password at home. So this list should be short, and each password on it should be very long.
? Filter for the attribute `ServicePrincipalName`, with a star for: any value.
? `Get-ADUser -Filter 'ServicePrincipalName -like "*"'`
? krbtgt, svc-shipsync and svc-sql. Without krbtgt: **2**.
! Get-ADUser -Filter 'ServicePrincipalName -like "*"' -Properties PasswordLastSet | Select-Object SamAccountName, PasswordLastSet
~ ans 3: krbtgt is in this list in every domain. Do not count it.
## old > Why they are a problem
An old password has had a lot of time to leak. And in old times, people chose shorter ones.
? Ask for the property PasswordLastSet of the two.
? `Get-ADUser -Filter 'ServicePrincipalName -like "*"' -Properties PasswordLastSet | Select-Object SamAccountName, PasswordLastSet`
? It is **svc-sql**.
! Get-ADUser -Filter 'ServicePrincipalName -like "*"' -Properties PasswordLastSet | Select-Object SamAccountName, PasswordLastSet
~ ans svc-backup: Its password is old, too, but it has no service principal name.
# An account without a password
## kds > Step by step
From this key, every domain controller calculates the same passwords. You need it once in the life of a forest. Normally it counts after 10 hours. In this lab you do not want to wait so long.
? The command is `Add-KdsRootKey`.
? With `-EffectiveTime` you can set a start in the past: `(Get-Date).AddHours(-10)`
? `Add-KdsRootKey -EffectiveTime ((Get-Date).AddHours(-10))`
! Add-KdsRootKey -EffectiveTime ((Get-Date).AddHours(-10))
~ cmd /effectiveimmediately/i: The name promises more than it does: this key counts in 10 hours. For the lab, use `-EffectiveTime ((Get-Date).AddHours(-10))`.
## gmsa > Step by step
You name the computer that may fetch the password, not a person. Nobody will ever type it.
? `New-ADServiceAccount` needs a name, a `-DNSHostName`, and the list of computers.
? A computer account ends with a dollar sign: `FILES01$`.
? `New-ADServiceAccount gmsa-backup -DNSHostName gmsa-backup.harbourline.lab -PrincipalsAllowedToRetrieveManagedPassword FILES01$`
! New-ADServiceAccount gmsa-backup -DNSHostName gmsa-backup.harbourline.lab -PrincipalsAllowedToRetrieveManagedPassword FILES01$
~ if gmsa(gmsa-backup) && !gmsa(gmsa-backup, FILES01$): The account exists, but FILES01 may not use it. `Set-ADServiceAccount gmsa-backup -PrincipalsAllowedToRetrieveManagedPassword FILES01$`
~ if tried(/new-adserviceaccount/i) && !adkds(): Key does not exist: the domain has no root key that counts already. Do the step before.
## test > Step by step
A test before you touch the service. It asks whether this very computer can get the password.
? `Test-ADServiceAccount gmsa-backup`
? If it says False with a warning, look at the list of allowed computers.
? It answers **True**.
! Test-ADServiceAccount gmsa-backup
~ ans false: Then FILES01 is not in the list, or the account does not exist yet.
## install > Step by step
This step prepares the computer. It checks everything once more and remembers the account.
? The same name, another verb.
? `Install-ADServiceAccount gmsa-backup`
! Install-ADServiceAccount gmsa-backup
# Move the backup
## move > Step by step
Now the service gets its new identity. It keeps working under the old one until it starts again. So the restart is a part of the change, and it shows at once whether everything is right.
? In PowerShell the program is called `sc.exe`. After `obj=` comes a space, and the name stands in single quotes.
? `sc.exe config HarbourBackup obj= 'HARBOURLINE\gmsa-backup$' password= ''`
? Then `Restart-Service HarbourBackup`
! sc.exe config HarbourBackup obj= 'HARBOURLINE\gmsa-backup$' password= ''
! Restart-Service HarbourBackup
~ cmd /^sc config/i: In PowerShell, `sc` means Set-Content and writes a file. Use `sc.exe`.
~ cmd /"HARBOURLINE\\gmsa-backup\$"/i: In double quotes, PowerShell may look for a variable behind the dollar sign. Take single quotes.
~ if svcacct(HarbourBackup, HARBOURLINE\gmsa-backup$) && !svcruns(HarbourBackup, HARBOURLINE\gmsa-backup$): The account is set. Restart the service, so that it is used.
## off > Least power
In real life, wait for one good night of backups first. Then switch the old account off, and delete it after some months.
? You know this command from the lab about users.
? `Disable-ADAccount svc-backup`
! Disable-ADAccount svc-backup
~ if noaduser(svc-backup): Deleted. If something else used this account, you cannot go back now. Disabling is the careful way.
