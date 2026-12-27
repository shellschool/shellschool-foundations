# Few and strong
## mary > Few and strong
Mary runs the company, but her account does not run the domain. She reads mails and opens attachments all day. If one of them is bad, it must not have the keys to everything.
? `Remove-ADGroupMember`, the group, the member.
? `Remove-ADGroupMember "Domain Admins" -Members mary.oakley`, and confirm with Y.
! Remove-ADGroupMember "Domain Admins" -Members mary.oakley
~ if adoff(mary.oakley): She still works here! Enable her account, and only take away the group.
## prot > Few and strong
From the next sign-in, your administration account cannot be used with NTLM or RC4 any more, and its ticket lives only four hours. Some old tools stop working. Better they than the domain.
? The group exists already in every domain.
? `Add-ADGroupMember "Protected Users" -Members martin.adm`
! Add-ADGroupMember "Protected Users" -Members martin.adm
~ if admember(Protected Users, martin.olson): That is your everyday account. The powerful one is `martin.adm`.
~ if admember(Protected Users, svc-sql) || admember(Protected Users, svc-backup): Services do not work with these limits. Take them out again.
## deleg > Few and strong
If you open a folder on such a server, it receives a copy of your TGT, and could go to any other server in your name. The program that needed it is gone, and the setting has stayed.
? The property is TrustedForDelegation.
? `Get-ADComputer -Filter 'TrustedForDelegation -eq $true'` also lists the domain controllers. That is normal.
? The other one is **FILES01**.
! Get-ADComputer -Filter 'TrustedForDelegation -eq $true' | Select-Object Name
~ ans dc01: Domain controllers have this by nature. Which other computer is in the list?
## nodeleg > Few and strong
From now on FILES01 can prove who you are, but it cannot go anywhere in your name. In the console it is the tab Delegation of the computer.
? `Set-ADComputer` has an option with the same name as the property.
? `Set-ADComputer FILES01 -TrustedForDelegation $false`
! Set-ADComputer FILES01 -TrustedForDelegation $false
## pso > Different password rules
Twelve characters for everybody, sixteen for those who can delete the company. Two commands: make the rules, then say for whom.
? `New-ADFineGrainedPasswordPolicy PSO-Admins -Precedence 10 -MinPasswordLength 16 -LockoutThreshold 10`
? `Add-ADFineGrainedPasswordPolicySubject PSO-Admins -Subjects "Domain Admins"`
? Check it with `Get-ADUserResultantPasswordPolicy martin.adm`.
! New-ADFineGrainedPasswordPolicy PSO-Admins -Precedence 10 -MinPasswordLength 16 -LockoutThreshold 10
! Add-ADFineGrainedPasswordPolicySubject PSO-Admins -Subjects "Domain Admins"
~ if pso(PSO-Admins) && !psofor(martin.adm, PSO-Admins): The rules exist, but they count for nobody yet. Add the group with `Add-ADFineGrainedPasswordPolicySubject`.
~ if pso(PSO-Admins, min, <16): Too short. `Set-ADFineGrainedPasswordPolicy PSO-Admins -MinPasswordLength 16`
# A wall between the tiers
## tier > Tiers
A rule on paper is broken on the first stressful day. A rule in a policy is not. From now on a Domain Admin cannot sign in on a laptop, even if he wants to.
? In Group Policy Management: right-click the OU **Workstations**, **Create a GPO in this domain, and Link it here...**, with the name `Tier Rule`.
? **Edit...** it, and type `Deny log on` into the search field. Open **Deny log on locally**.
? **Add User or Group...**, `Domain Admins`. The better rule contains Remote Desktop, too.
~ if gpset(Tier Rule, r.nolocal, Domain Admins) && !gplink(Tier Rule, Workstations): The setting is right. Now link the GPO to the OU Workstations.
~ if gplink(Tier Rule, Domain Controllers) || gplink(Tier Rule, domain): Careful! This way you lock the administrators out of the domain controllers. Remove this link, and use Workstations.
~ if gpset(Tier Rule, r.local): That is Allow log on locally. You need the one that begins with Deny.
## try > Tiers
Always test a rule from the side that should be stopped. Your password is right, and Windows still says no.
? Open **Remote Desktop**. The sign-in screen of WS-12 is waiting.
? Name `martin.adm`, password `Bollard-Compass-61!`
? The message must say: The sign-in method you're trying to use isn't allowed.
~ if wsuser(martin.adm): You are in, so the rule does not work yet. Check the GPO, sign out, and try again.
# One password for each computer
## ou > Windows LAPS
The computers write their password into their own object. Normally they may not do that. This command gives them the right, and only for this one attribute.
? The command begins with `Set-LapsADComputerSelf`. Press Tab.
? `Set-LapsADComputerSelfPermission -Identity Workstations`
! Set-LapsADComputerSelfPermission -Identity Workstations
## laps > Windows LAPS
Now the order to all workstations: take care of your administrator password, and put it into Active Directory.
? Edit **Workstation Baseline**, and search for `backup directory`.
? Enabled, and as the backup directory: Active Directory.
? In PowerShell: `Set-GPRegistryValue "Workstation Baseline" -Key "HKLM\Software\Microsoft\Windows\CurrentVersion\Policies\LAPS" -ValueName BackupDirectory -Type DWord -Value 2`
! Set-GPRegistryValue "Workstation Baseline" -Key "HKLM\Software\Microsoft\Windows\CurrentVersion\Policies\LAPS" -ValueName BackupDirectory -Type DWord -Value 2
## got > Windows LAPS
The laptop reads the policy, thinks of a password, sets it for the local Administrator, and stores it. All of that takes a second.
? You can start the refresh from here: `Invoke-GPUpdate`
? `Invoke-GPUpdate -Computer WS-12`
! Invoke-GPUpdate -Computer WS-12
~ if gpset(Workstation Baseline, t.lapsdir, Enabled) && !lapsou(Workstations): The policy is there, but the computers may not write yet. `Set-LapsADComputerSelfPermission -Identity Workstations`
## read > Windows LAPS
Fourteen random characters, only for this one laptop, and in 30 days it will be another one. If somebody steals it, he has one laptop, not sixty.
? In the console: the tab LAPS of WS-12. In PowerShell: `Get-LapsADPassword`.
? Without `-AsPlainText` you see only that there is one.
? `Get-LapsADPassword WS-12 -AsPlainText`
! Get-LapsADPassword WS-12 -AsPlainText
# Eyes open
## audit > A log that sees
At the moment, somebody could change a policy or the permissions of an OU, and the log would say nothing. With this setting it writes who changed which attribute: event 5136.
? In Group Policy Management: OU Domain Controllers, right-click the **Default Domain Controllers Policy**, **Edit...**
? Search for `Directory Service Changes`. The place is Advanced Audit Policy Configuration, Audit Policies, DS Access.
? Tick **Configure the following audit events** and **Success**, then OK.
~ if gpset(Workstation Baseline, au.Directory Service Changes) || gpset(Default Domain Policy, au.Directory Service Changes): These events happen on the domain controllers. Set it in the Default Domain Controllers Policy.
~ if gpset(Default Domain Controllers Policy, au.Directory Service Access): That is the neighbour. The one that you need ends with Changes.
## krb > Ready for the worst day
The key of this account seals every ticket. If it was stolen last year and never changed, the thief can still write tickets. 95 days are good. In many domains the answer is: ten years.
? `Get-ADUser krbtgt -Properties PasswordLastSet`
? Let PowerShell do the subtraction: `((Get-Date) - (Get-ADUser krbtgt -Properties PasswordLastSet).PasswordLastSet).Days`
? It was **95** days ago.
! ((Get-Date) - (Get-ADUser krbtgt -Properties PasswordLastSet).PasswordLastSet).Days
