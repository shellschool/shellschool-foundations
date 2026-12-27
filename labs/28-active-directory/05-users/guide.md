# Two tickets before coffee
## who > Forgotten and locked
Somebody typed a wrong password too often. The domain now refuses even the right one. The ticket gives no name, but the directory knows it.
? There is a command only for such searches: `Search-ADAccount`.
? It has an option for locked accounts: `-LockedOut`.
? It is **tyler.reed**.
! Search-ADAccount -LockedOut
~ ans grace.miller: She has forgotten her password. That is another ticket. Who is locked?
~ cmd /^get-aduser.*lockedout/i: LockedOut must be asked for with `-Properties LockedOut`. `Search-ADAccount -LockedOut` is easier.
## unlock > Forgotten and locked
Unlocking does not change the password. If Tyler still knows it, he can work again at once. Ask him what happened: ten wrong tries by himself are fine, ten by somebody else are not.
? The verb is Unlock.
? `Unlock-ADAccount tyler.reed`, or in the console: Properties, Account, **Unlock account**.
! Unlock-ADAccount tyler.reed
~ cmd /^enable-adaccount tyler/i: He is not disabled, he is locked. The command is `Unlock-ADAccount`.
# People come
## new > Create an account
Nora starts today at the port. Think of all parts: the names, the right OU, a password, and the switch that turns the account on.
? With the console: open Harbourline, Staff, Port. Right-click Port, **New**, **User**.
? With PowerShell: first `$p = Read-Host "New password" -AsSecureString`. Take a long password with letters, digits and signs.
? `New-ADUser -Name "Nora West" -SamAccountName nora.west -UserPrincipalName nora.west@harbourline.lab -Path "OU=Port,OU=Staff,OU=Harbourline,DC=harbourline,DC=lab" -AccountPassword $p -Enabled $true`
! $p = Read-Host "New password" -AsSecureString
! New-ADUser -Name "Nora West" -SamAccountName nora.west -UserPrincipalName nora.west@harbourline.lab -Path "OU=Port,OU=Staff,OU=Harbourline,DC=harbourline,DC=lab" -AccountPassword $p -Enabled $true
~ if aduser(nora.west) && !adin(nora.west, Port): She exists, but in the wrong place. Right-click her, **Move...**, Port. Next time add `-Path`.
~ if aduser(nora.west) && adoff(nora.west): She exists, but the account is off. Was the password too simple? Then Windows has created her without one. Set a new password, then `Enable-ADAccount nora.west`.
~ cmd /accountpassword ['"]?[a-z0-9]+['"]? /i: A plain text is not accepted as a password. First: `$p = Read-Host "New password" -AsSecureString`.
## attrs > Settings of the account
These attributes are not only decoration. The address book shows them, and many companies give rights or licences by department.
? The command to change a user is `Set-ADUser`.
? The options are `-Department` and `-Title`. A title with a space needs quotes.
? `Set-ADUser nora.west -Department Port -Title "Crane Operator"`
! Set-ADUser nora.west -Department Port -Title "Crane Operator"
~ if adis(nora.west, Department, Port) && !adis(nora.west, Title, Crane Operator): The department is right. Now the title: `-Title "Crane Operator"`.
## reset > Forgotten and locked
You set a first password and tell it to Grace on the phone. Because two people know it now, she must choose her own one at the next sign-in. You called her back on her number, of course.
? Two steps: a new password, then the setting. In the console, **Reset Password...** does both.
? `Set-ADAccountPassword grace.miller -Reset -NewPassword $p`
? Then `Set-ADUser grace.miller -ChangePasswordAtLogon $true`
! $p = Read-Host "New password" -AsSecureString
! Set-ADAccountPassword grace.miller -Reset -NewPassword $p
! Set-ADUser grace.miller -ChangePasswordAtLogon $true
~ if pwnew(grace.miller) && !adLike(grace.miller, PasswordExpired, /true/): The password is new. Now force her to change it: `Set-ADUser grace.miller -ChangePasswordAtLogon $true`.
~ cmd /^set-adaccountpassword grace\.miller -newpassword/i: Without `-Reset`, PowerShell asks for the old password. Grace does not know it.
## first > Forgotten and locked
See it from the other side. Windows accepts the first password only for one thing: to choose a new one. It must follow the rules of the domain, and it must not be the same.
? Open **Remote Desktop**. The sign-in screen of WS-12 is waiting.
? Sign in as `grace.miller` with the password that you have just set.
? Type a new password twice. It needs capital and small letters and a digit, and not her name.
~ if logon-failed: If the password is refused, set it once more on DC01, and write it down for a moment.
# People go
## ends > Settings of the account
If you know the last day already, tell the account now. Nobody has to remember it at the end of December, when half of the team is on holiday.
? In the console: Properties, Account, **End of:**. In PowerShell: `Set-ADAccountExpiration`.
? In PowerShell the date is the moment of the end, so the first second of 2027.
? `Set-ADAccountExpiration ruth.palmer -DateTime "2027-01-01"`
! Set-ADAccountExpiration ruth.palmer -DateTime "2027-01-01"
~ cmd /accountexpiration.*(2026-12-31|12\/31\/2026|31 dec)/i: That is the first second of 31 December, so she could not work on her last day. Use `2027-01-01`.
~ if adoff(ruth.palmer): She still works here until December. Enable her account again, and set only the end.
## leave > When somebody leaves
Two steps. The first one closes the door. The second one keeps the department tidy, and takes away the policies and the delegated helpers of Sales.
? `Disable-ADAccount ben.foster`
? `Move-ADObject` wants an object, so begin with `Get-ADUser ben.foster` and a pipe.
? `Get-ADUser ben.foster | Move-ADObject -TargetPath "OU=Disabled,OU=Harbourline,DC=harbourline,DC=lab"`
! Disable-ADAccount ben.foster
! Get-ADUser ben.foster | Move-ADObject -TargetPath "OU=Disabled,OU=Harbourline,DC=harbourline,DC=lab"
~ if adoff(ben.foster) && !adin(ben.foster, Disabled): Disabled. Now move him into the OU Disabled below Harbourline.
~ if adin(ben.foster, Disabled) && adon(ben.foster): Moving alone does not lock anything. Disable the account, too.
~ if noaduser(ben.foster): Deleted, with all his rights and his history. Press Reset, and disable him instead.
# Tidy up
## idle > Clean up
An account that sleeps for months belongs to somebody who has left, or who never came. An attacker who finds its password can work with it for a long time.
? `Search-ADAccount` has the option `-AccountInactive`, together with `-TimeSpan` in days.
? `Search-ADAccount -AccountInactive -TimeSpan 90 -UsersOnly | Select-Object Name, Enabled, LastLogonDate`
? Administrator is built in. The other one that is enabled is **peter.lane**.
! Search-ADAccount -AccountInactive -TimeSpan 90 -UsersOnly | Select-Object Name, Enabled, LastLogonDate
~ ans helen.shaw: She has left, and her account is already disabled. Which one is still enabled?
~ ans krbtgt: This one belongs to Kerberos and is always disabled.
## never > Clean up
With this setting, the rule of the domain about old passwords does not count. For people there is hardly ever a good reason. Often somebody clicked it once to end a ticket quickly.
? `Search-ADAccount -PasswordNeverExpires -UsersOnly` lists all of them.
? Two people from Port are in the list. One of them has not been here for months.
? The other one is **owen.price**.
! Search-ADAccount -PasswordNeverExpires -UsersOnly | Select-Object Name, LastLogonDate, DistinguishedName
~ ans peter.lane: He has not been here for 143 days. Who in Port works every day?
~ ans svc-sql: A service, and not in the OU Port. Look for a person.
## fix > Clean up
His password now follows the rule again. If it is older than the maximum age, he must change it at the next sign-in, so tell him before you do it.
? Use `Set-ADUser`, with the same word as the property.
? `$false` means no.
? `Set-ADUser owen.price -PasswordNeverExpires $false`
! Set-ADUser owen.price -PasswordNeverExpires $false
~ cmd /passwordneverexpires false/i: It needs the dollar sign: `$false`.
## csv > Many at once
Three are quick to click, three hundred are not. The list comes from personnel, and each line becomes one account.
? Look at the list: `Import-Csv C:\Users\martin.adm\Documents\interns.csv`. The columns are Name and Sam.
? Send it to `ForEach-Object { New-ADUser ... }`. Inside, `$_.Name` and `$_.Sam` are the values of the line.
? `Import-Csv C:\Users\martin.adm\Documents\interns.csv | ForEach-Object { New-ADUser -Name $_.Name -SamAccountName $_.Sam -Path "OU=Sales,OU=Staff,OU=Harbourline,DC=harbourline,DC=lab" -AccountPassword $p -Enabled $true }`
! $p = Read-Host "New password" -AsSecureString
! Import-Csv C:\Users\martin.adm\Documents\interns.csv | ForEach-Object { New-ADUser -Name $_.Name -SamAccountName $_.Sam -Path "OU=Sales,OU=Staff,OU=Harbourline,DC=harbourline,DC=lab" -AccountPassword $p -Enabled $true }
~ if aduser(amy.collins) && !adin(amy.collins, Sales): They exist, but not in Sales. Move them, or delete them and try again with `-Path`.
~ if aduser(amy.collins) && adoff(amy.collins): They exist, but they are switched off. If the password was too simple, they have none: set a better one with `Set-ADAccountPassword -Reset`, then use `Enable-ADAccount`.
