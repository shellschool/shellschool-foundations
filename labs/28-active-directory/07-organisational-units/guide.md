# Order in the tree
## count > Plan the tree
Before you change a tree, look at it. Harbourline has one OU per department below Staff.
? Open Harbourline and Staff in the console, and count.
? In PowerShell, `-SearchScope OneLevel` looks only one level down.
? Finance, IT, Operations, Port and Sales: **5**.
! Get-ADOrganizationalUnit -Filter * -SearchBase "OU=Staff,OU=Harbourline,DC=harbourline,DC=lab" -SearchScope OneLevel
~ ans 6: Without `-SearchScope OneLevel`, Staff itself is counted, too.
## legal > Build, move, protect
Does one lawyer need her own OU? Here yes: her laptop and her account will get stricter policies than the rest.
? Right-click Staff, **New**, **Organizational Unit**.
? In PowerShell: `New-ADOrganizationalUnit`, with `-Path` for the OU above it.
? `New-ADOrganizationalUnit Legal -Path "OU=Staff,OU=Harbourline,DC=harbourline,DC=lab"`
! New-ADOrganizationalUnit Legal -Path "OU=Staff,OU=Harbourline,DC=harbourline,DC=lab"
~ if adou(Legal) && !adou(Harbourline/Staff/Legal): It exists, but not below Staff. Remove its protection and move it, or make it again.
## diana > Build, move, protect
After the move her distinguished name is different. Her logon name, her password, her SID and her groups are the same.
? Right-click Diana Frost in Finance, then **Move...**
? In PowerShell: `Get-ADUser diana.frost | Move-ADObject -TargetPath ...`
? `Get-ADUser diana.frost | Move-ADObject -TargetPath "OU=Legal,OU=Staff,OU=Harbourline,DC=harbourline,DC=lab"`
! Get-ADUser diana.frost | Move-ADObject -TargetPath "OU=Legal,OU=Staff,OU=Harbourline,DC=harbourline,DC=lab"
~ cmd /^move-adobject diana\.frost/i: `Move-ADObject` does not know logon names. Begin with `Get-ADUser diana.frost |`.
## stray > What an OU is for
Somebody joined a laptop without a plan. It works, but none of the company's policies arrive there: no updates plan, no screen lock.
? Click the container **Computers** in the tree, directly below harbourline.lab.
? Its name in commands begins with CN, because it is not an OU: `CN=Computers,DC=harbourline,DC=lab`.
? It is **WS-22**.
! Get-ADComputer -Filter * -SearchBase "CN=Computers,DC=harbourline,DC=lab"
~ cmd /ou=computers/i: It is a container, not an OU: `CN=Computers,DC=harbourline,DC=lab`.
## home > Build, move, protect
The laptop gets its policies at the next refresh, or after a restart.
? The same way as with Diana, but the object comes from `Get-ADComputer`.
? `Get-ADComputer WS-22 | Move-ADObject -TargetPath "OU=Workstations,OU=Harbourline,DC=harbourline,DC=lab"`
! Get-ADComputer WS-22 | Move-ADObject -TargetPath "OU=Workstations,OU=Harbourline,DC=harbourline,DC=lab"
~ if noadcomp(WS-22): Deleted. A deleted computer account means that the laptop must join again. Press Reset.
## try > Build, move, protect
You are a Domain Admin, and still you cannot. This message confuses many people, because it does not name the reason.
? The command is `Remove-ADOrganizationalUnit` with the distinguished name.
? `Remove-ADOrganizationalUnit "OU=Old Projects,OU=Harbourline,DC=harbourline,DC=lab"`, and confirm with Y.
? It says: **Access is denied**.
! Remove-ADOrganizationalUnit "OU=Old Projects,OU=Harbourline,DC=harbourline,DC=lab"
~ if noadou(Harbourline/Old Projects): You have already removed the protection and deleted it. Before that, the message was: Access is denied.
## del > Build, move, protect
Taking the protection away is a second, conscious step. That is all it does, and it has saved many departments.
? Console: **View**, **Advanced Features**. Then Properties of Old Projects, tab **Object**, remove the tick.
? PowerShell: `Set-ADOrganizationalUnit` with `-ProtectedFromAccidentalDeletion $false`.
? Then delete it again.
! Set-ADOrganizationalUnit "OU=Old Projects,OU=Harbourline,DC=harbourline,DC=lab" -ProtectedFromAccidentalDeletion $false
! Remove-ADOrganizationalUnit "OU=Old Projects,OU=Harbourline,DC=harbourline,DC=lab"
~ if ounoprot(Harbourline/Old Projects): The protection is gone. Now delete it.
# One task for the help desk
## deleg > Delegation
Jason's administration account is in the group GG-HelpDesk. You give the right to the group, so the next technician gets it automatically. The right begins at Staff and reaches all departments below.
? In the console, right-click **Staff**, then **Delegate Control...**
? Add `GG-HelpDesk`, then **Next**.
? Tick **Reset user passwords and force password change at next logon**, then **Next** and **Finish**.
~ if adacl(Harbourline, GG-HelpDesk, reset): You chose the OU Harbourline. That includes Admins and Service Accounts. Remove the entry there, and use Staff.
~ if adacl(Staff, jason.adm, reset): That works for Jason, but not for his next colleague. Give it to the group GG-HelpDesk.
~ if admember(Domain Admins, jason.adm) || admember(Domain Admins, GG-HelpDesk): That is exactly what we want to avoid. Take it out again, and use the wizard.
## jason > Delegation
Jason works on WS-12, not on the domain controller. His PowerShell there has the module ActiveDirectory, because the tools (RSAT) are installed.
? In the Remote Desktop window: `$p = Read-Host "New password" -AsSecureString`
? Then the command that you know from the lab about users.
? `Set-ADAccountPassword lily.bright -Reset -NewPassword $p`
! [ws12] $p = Read-Host "New password" -AsSecureString
! [ws12] Set-ADAccountPassword lily.bright -Reset -NewPassword $p
~ if tried(/set-adaccountpassword lily/i) && !adacl(Staff, GG-HelpDesk, reset): Access is denied? Then the delegation on Staff is still missing.
## limit > Protected accounts
If this worked, Jason could make himself Domain Admin in one minute, and so could everybody who steals his account. Try it. It is allowed here, and it is a good test after every delegation.
? The same command, with another name.
? `Set-ADAccountPassword martin.adm -Reset -NewPassword $p`
? It says: **Access is denied**.
! [ws12] Set-ADAccountPassword martin.adm -Reset -NewPassword $p
~ cmd /^set-adaccountpassword martin\.adm -newpassword/i: Without `-Reset`, PowerShell asks for the old password. Add `-Reset`.
## flag > Protected accounts
This number has no effect by itself. It is a mark left by the process that protects powerful accounts. It is useful for you: a search for adminCount 1 finds everybody who is or was powerful.
? On DC01, ask for the property with `-Properties adminCount`.
? `Get-ADUser martin.adm -Properties adminCount`
? It is **1**.
! Get-ADUser martin.adm -Properties adminCount
# A hole in the fence
## wide > Rights that are too wide
Nobody sees this in the normal view. The account belongs to a sales representative. With full control over the OU, she can change every workstation of the company, or whoever has her password can.
? Console: **View**, **Advanced Features**. Then right-click Workstations, **Properties**, tab **Security**.
? PowerShell: `(Get-Acl "AD:\OU=Workstations,OU=Harbourline,DC=harbourline,DC=lab").Access`
? It is **chloe.ward**.
! (Get-Acl "AD:\OU=Workstations,OU=Harbourline,DC=harbourline,DC=lab").Access | Select-Object IdentityReference, ActiveDirectoryRights
~ ans domain admins: They are allowed to. Look for the name of a person.
~ ans system: That is Windows itself. Look for the name of a person.
## close > Rights that are too wide
Remove the entry, not the person. Then find out how it came there: a favour, a mistake, or an attacker who wanted to come back later.
? In the tab **Security**, click her line, then **Remove**, then **OK**.
? Or with the classic tool: `dsacls` and `/R`, which removes all entries of one account.
? `dsacls "OU=Workstations,OU=Harbourline,DC=harbourline,DC=lab" /R chloe.ward`
! dsacls "OU=Workstations,OU=Harbourline,DC=harbourline,DC=lab" /R chloe.ward
~ if adoff(chloe.ward) || noaduser(chloe.ward): Chloe has done nothing wrong. Remove only the entry at the OU.
