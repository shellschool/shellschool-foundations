# What everybody can read
## desc > 1. Passwords in plain sight
Lily could type this command on her laptop, and so could somebody who has stolen her password. The field Description is for hints, and people write what they need: passwords.
? Search the descriptions for words such as pw, pass or password.
? `Get-ADUser -Filter 'Description -like "*pw*"' -Properties Description`
? It is **port.terminal**.
! Get-ADUser -Filter 'Description -like "*pw*"' -Properties Description
## clean > 1. Passwords in plain sight
Two steps, and the second one is the important one. The old password must be considered known, for as long as it has stood there.
? `Set-ADUser port.terminal -Description "Terminal at gate 2"`
? Then `$p = Read-Host "New password" -AsSecureString`
? And `Set-ADAccountPassword port.terminal -Reset -NewPassword $p`
! Set-ADUser port.terminal -Description "Terminal at gate 2"
! $p = Read-Host "New password" -AsSecureString
! Set-ADAccountPassword port.terminal -Reset -NewPassword $p
~ if !adLike(port.terminal, Description, /pw/i) && !pwnew(port.terminal): The description is clean, but the old password still works. Set a new one.
## sysvol > 1. Passwords in plain sight
This file is eleven years old. Everybody in the domain can read SYSVOL, and the key for this kind of encryption is public. So the password in it is as good as plain text. (Here it is only a placeholder.)
? Search all XML files below `C:\Windows\SYSVOL\sysvol\harbourline.lab\Policies`.
? `Get-ChildItem C:\Windows\SYSVOL\sysvol\harbourline.lab\Policies -Recurse -Filter *.xml | Select-String cpassword`
? The user name is **helpdesk-local**.
! Get-ChildItem C:\Windows\SYSVOL\sysvol\harbourline.lab\Policies -Recurse -Filter *.xml | Select-String cpassword
~ ans groups.xml: That is the file. Look into the line for userName.
## gpp > 1. Passwords in plain sight
If you delete the policy, its folder disappears from SYSVOL on all domain controllers. The password itself is still set on the old laptops, so it must be changed there. LAPS does that in the next lab.
? `Get-GPO -All` shows its name: Local Help Desk 2015.
? `Remove-GPO "Local Help Desk 2015"`
! Remove-GPO "Local Help Desk 2015"
~ if gpo(Local Help Desk 2015) && !gplink(Local Help Desk 2015, Workstations): The link is gone, but the policy and its file still exist. Delete the policy.
# A noisy morning
## spray > 2. Weak passwords of people: spraying
One failed sign-in means nothing. Twelve accounts, one after the other, three seconds apart, all from the same address: no person does that.
? Look for event 4771 in the Security log, with Event Viewer or PowerShell.
? `Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4771} | Select-Object -First 3 | Format-List`
? The Client Address is **10.20.4.77**. No computer of the company has this address.
! Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4771} | Select-Object -First 3 | Format-List
~ ans 10.20.4.5: That is DC01 itself. Read the Client Address in the event.
## hit > 2. Weak passwords of people: spraying
After the failures comes the question that really counts: did it work with anybody? A success from the same address answers it.
? Event 4768 is a ticket for signing in. There are many of them. Filter for the address.
? `Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4768} | Where-Object Message -match '10\.20\.4\.77' | Format-List`
? It is **sarah.hill**.
! Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4768} | Where-Object Message -match '10\.20\.4\.77' | Format-List
~ ans megan.fisher: She comes later in this story. Who got the ticket 4768 from this address?
## react > 2. Weak passwords of people: spraying
The attacker knows her password. A new one stops the next sign-in. Tickets that he already has work for up to ten hours more, so sign her out everywhere and watch the address.
? `$p` still holds a password, or read a new one.
? `Set-ADAccountPassword sarah.hill -Reset -NewPassword $p`
! $p = Read-Host "New password" -AsSecureString
! Set-ADAccountPassword sarah.hill -Reset -NewPassword $p
~ if adoff(sarah.hill): Disabling her stops the attacker as well, and also Sarah. Now give her a new password, then enable her again.
# Quiet requests
## roast > 3. Weak passwords of services: Kerberoasting
Three tickets for three services within three seconds. Megan works on the dock and has never used a database. All normal tickets this morning have the type 0x12.
? Event 4769, and in the text the encryption type 0x17.
? `Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4769} | Where-Object Message -match '0x17' | Format-List`
? It is **megan.fisher**. Her password is known, too.
! Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4769} | Where-Object Message -match '0x17' | Format-List
~ ans svc-sql: That is one of the services for which a ticket was requested. Who asked for it?
## weak > 3. Weak passwords of services: Kerberoasting
The attacker now has three tickets at home and tries passwords. The older the password, the more likely it is short and made by a human.
? Get all accounts with an SPN, with PasswordLastSet, and sort them.
? `Get-ADUser -Filter 'ServicePrincipalName -like "*"' -Properties PasswordLastSet | Sort-Object PasswordLastSet | Select-Object SamAccountName, PasswordLastSet`
? It is **svc-gantry**.
! Get-ADUser -Filter 'ServicePrincipalName -like "*"' -Properties PasswordLastSet | Sort-Object PasswordLastSet | Select-Object SamAccountName, PasswordLastSet
~ ans krbtgt: This one belongs to Kerberos itself. Which of the three services is it?
## gantry > 3. Weak passwords of services: Kerberoasting
Nobody needs it any more, so it is easy: off with it. The two others need new long passwords, or better a managed account, as in lab 13.
? `Disable-ADAccount svc-gantry`
? The name is removed with `setspn -D`, first the name, then the account.
? `setspn -D HTTP/gantry.harbourline.lab svc-gantry`
! Disable-ADAccount svc-gantry
! setspn -D HTTP/gantry.harbourline.lab svc-gantry
~ if adoff(svc-gantry) && !nospn(svc-gantry): Disabled. Now remove its service principal name with `setspn -D`.
~ if noaduser(svc-gantry): Deleted. It closes the hole, but you lose the evidence. Press Reset, and disable it instead.
## asrep > 4. No pre-authentication: AS-REP roasting
Somebody once set this tick for an old program. For this account, the domain controller sends an encrypted answer to everybody who asks, even to strangers without an account.
? The property is DoesNotRequirePreAuth.
? `Get-ADUser -Filter 'DoesNotRequirePreAuth -eq $true'`
? It is **harry.cooper**.
! Get-ADUser -Filter 'DoesNotRequirePreAuth -eq $true'
## pre > 4. No pre-authentication: AS-REP roasting
Nothing modern needs this exception. In the console it is a tick on the tab Account.
? The command for such settings is `Set-ADAccountControl`.
? `Set-ADAccountControl harry.cooper -DoesNotRequirePreAuth $false`
! Set-ADAccountControl harry.cooper -DoesNotRequirePreAuth $false
~ cmd /^set-aduser harry/i: This setting belongs to another command: `Set-ADAccountControl`.
# The crown jewels
## dcsync > 6. The right to copy the directory: DCSync
This is the loudest alarm of the whole module. A service account asked for the replication of all secrets. Domain controllers do this among themselves, a program for ship manifests never does.
? There is only one event 4662 in the log.
? `Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4662} | Format-List`
? It is **svc-shipsync**.
! Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4662} | Format-List
~ ans dc01$: That would be normal. Read the line Account Name below Subject.
## right > 6. The right to copy the directory: DCSync
Closing the hole is one line. But the hashes are gone. In real life you now change the password of krbtgt twice, then all passwords of administrators and services, and you call for help from outside.
? Look at the permissions of the domain: `dsacls "DC=harbourline,DC=lab"`
? `/R` removes all entries of one account.
? `dsacls "DC=harbourline,DC=lab" /R svc-shipsync`
! dsacls "DC=harbourline,DC=lab"
! dsacls "DC=harbourline,DC=lab" /R svc-shipsync
~ if adoff(svc-shipsync): That stops it for now. But the right is still there, for the day when somebody enables the account again. Remove it.
