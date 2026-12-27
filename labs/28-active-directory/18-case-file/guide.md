# One name too many
## who > Work backwards
Begin with what Jason has seen. Look at the whole list, also through the groups inside, and ask when each account was created.
? `Get-ADGroupMember "Domain Admins" -Recursive`
? You know Administrator and martin.adm. For the other one: `Get-ADUser support.desk -Properties whenCreated`
? It is **support.desk**, created at about 01:20 last night.
! Get-ADGroupMember "Domain Admins" -Recursive | Select-Object SamAccountName
! Get-ADUser support.desk -Properties whenCreated, whenChanged
~ ans gg-serveradmins: That is a group. Which account in it is new? Use `-Recursive`.
## via > Work backwards
The attacker did not touch Domain Admins itself. This change would have been the first thing that everybody looks at.
? Ask from the other side: in which groups is the account?
? `Get-ADPrincipalGroupMembership support.desk | Select-Object Name`
? It is **GG-ServerAdmins**, which is a member of Domain Admins since 2023.
! Get-ADPrincipalGroupMembership support.desk | Select-Object Name
~ ans domain users: Everybody is in this one. Look for the other group.
## maker > Work backwards
Every event has a Subject: the one who did it. And a target: the one to whom it was done. Do not mix them up.
? `Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4720} | Format-List`
? The Account Name below **Subject**.
? It is **svc-sql**.
! Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4720,4728} | Format-List
~ ans support.desk: That is the new account, the target. Who is the Subject?
# Back through the night
## pc > Work backwards
A database does not create users. So a person was using this account. Find its sign-in (4768) during the night and look at the address.
? `Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4768} | Where-Object Message -match 'svc-sql' | Format-List`
? The address is 10.20.4.118. Ask DNS for the name: `nslookup 10.20.4.118`
? It is **WS-18**, the PC in the sales office.
! Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4768} | Where-Object Message -match 'svc-sql' | Format-List
! nslookup 10.20.4.118
~ ans sql01: There it should be. Read the Client Address of the event during the night.
~ ans 10.20.4.118: Right address. What is the name of this computer? `nslookup` knows it.
## ticket > Work backwards
You know this pattern from lab 16: a ticket for a service, with the old encryption, asked for by somebody who does not need it. Between 23:05 and 00:38 the password was guessed, somewhere else.
? Event 4769 with 0x17.
? `Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4769} | Where-Object Message -match '0x17' | Format-List`
? It is **ben.foster**.
! Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4769} | Where-Object Message -match '0x17' | Format-List
~ ans svc-sql: That is the service. Whose account asked for the ticket?
## tries > Work backwards
Ben sat on his sofa at 22:41. Somebody tried the same password with one account after the other, and at Ben it worked. This is the beginning of the story.
? Event 4771 is a failed attempt. Count them.
? `(Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4771}).Count`
? There were **11**.
! (Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4771}).Count
~ ans 12: With Ben it is twelve. The question is about the others, which failed.
# What did he leave behind?
## gpo > Typical backdoors in a domain
A good name hides best among other good names. The day of creation cannot be hidden so easily.
? Sort all policies by CreationTime.
? `Get-GPO -All | Sort-Object CreationTime -Descending | Select-Object DisplayName, CreationTime`
? It is **Windows Update Helper**.
! Get-GPO -All | Sort-Object CreationTime -Descending | Select-Object DisplayName, CreationTime
~ ans workstation baseline: This one is months old. Sort by CreationTime.
## blind > Typical backdoors in a domain
He linked it to all workstations. From the next refresh on, PowerShell would no longer write down what it runs. That was the preparation for the next night.
? In Group Policy Management: click the policy, tab **Settings**.
? In PowerShell: `Get-GPOReport "Windows Update Helper" -ReportType Html`
? It disables: Turn on **PowerShell Script Block Logging**.
! Get-GPOReport "Windows Update Helper" -ReportType Html
# Act
## cut > React in the right order
Now you know enough. Three commands, one directly after the other, so that he has no time to move. The database stops working for a while. That is the smaller damage.
? `Disable-ADAccount` works for users and for computers. A computer account ends with a dollar sign.
? `Disable-ADAccount support.desk`, `Disable-ADAccount svc-sql`
? `Disable-ADAccount WS-18$`
! Disable-ADAccount support.desk
! Disable-ADAccount svc-sql
! Disable-ADAccount WS-18$
~ if noaduser(support.desk): Deleted. The door is closed, but the evidence is gone, too. Press Reset, and disable the account instead.
## chain > React in the right order
Server administrators do not need the domain. Without this old shortcut, svc-sql could not have made anybody a Domain Admin.
? Do not empty the group itself. Take it out of the other one.
? `Remove-ADGroupMember "Domain Admins" -Members GG-ServerAdmins`, and confirm with Y.
! Remove-ADGroupMember "Domain Admins" -Members GG-ServerAdmins
~ if noadmember(GG-ServerAdmins, support.desk) && admember(Domain Admins, GG-ServerAdmins): He is out of the group. But the shortcut itself is still there. Take the group out of Domain Admins.
## policy > React in the right order
Save a copy of the settings for the report first, for example with Get-GPOReport. Then away with it.
? In the console: right-click it below Group Policy Objects, **Delete**.
? `Remove-GPO "Windows Update Helper"`
! Remove-GPO "Windows Update Helper"
~ if gpo(Windows Update Helper) && !gplink(Windows Update Helper, Workstations): The link is gone, but the policy still exists. Delete it.
## door > React in the right order
Look at event 4662 of 01:52: support.desk asked for the replication of all secrets, a DCSync. The right for it survives every cleaning of groups, and only those who look for it will find it.
? The event: `Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4662} | Format-List`
? Look at the permissions of the domain: `dsacls "DC=harbourline,DC=lab"`
? Remove all entries of the account with `/R`.
? `dsacls "DC=harbourline,DC=lab" /R support.desk`
! dsacls "DC=harbourline,DC=lab"
! dsacls "DC=harbourline,DC=lab" /R support.desk
## keys > The new key of krbtgt
Ben's password is known. The key of krbtgt is known as well, and with it the attacker could write his own tickets for ten years. Today is the first of two changes. Tomorrow everybody else gets a new password, too.
? `$p = Read-Host "New password" -AsSecureString`
? `Set-ADAccountPassword ben.foster -Reset -NewPassword $p`, and the same for krbtgt.
? In the console it is **Reset Password...** You find krbtgt in the container Users.
! $p = Read-Host "New password" -AsSecureString
! Set-ADAccountPassword ben.foster -Reset -NewPassword $p
! Set-ADAccountPassword krbtgt -Reset -NewPassword $p
~ if pwnew(ben.foster) && !pwnew(krbtgt): Ben is done. Now krbtgt, because the whole directory was copied.
# The report
## rep > The report
The specialists arrive at noon. A clear page saves them hours. Open **Incident Report** and fill it in with your findings. Each field tells you if it does not match the evidence.
? The first account came from spraying, the second one from a ticket with RC4.
? He worked from WS-18. The new account hid in a group inside Domain Admins.
? The answers: one password tried with many accounts, WS-18, a ticket with RC4 guessed at home, only a member of a group inside Domain Admins, all passwords and krbtgt, a managed service account and no rights over the groups.
