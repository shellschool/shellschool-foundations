# Which kind of group?
## scope > Three scopes
The names at Harbourline tell you the kind: GG stands for global, DL for domain local. But a name is only a promise. The property is the truth.
? `Get-ADGroup GG-Finance`
? Look at the line GroupScope.
? It is **Global**.
! Get-ADGroup GG-Finance
~ ans security: That is the type, GroupCategory. The scope is one line further.
## member > AGDLP
A good domain local group has only groups as members, not people. Then its name says what is allowed, and the members say who.
? `Get-ADGroupMember` and the name of the group.
? Only one member is listed, and its class is group.
? It is **GG-Finance**.
! Get-ADGroupMember DL-Finance-Modify
~ ans paige.riley: She has the right, but not directly. She is in the group that is the member.
## deep > Look inside
The number that counts for security is not the number of direct members, but the number of people behind them.
? Add one option to `Get-ADGroupMember`, so that it opens all groups inside.
? `(Get-ADGroupMember DL-Shipping-Modify -Recursive).Count`
? There are **10**: four from Operations and six from Port.
! (Get-ADGroupMember DL-Shipping-Modify -Recursive).Count
~ ans 2: These are the two groups. How many people are inside them? Use `-Recursive`.
## mail > Two types
This group is only a list of addresses. Windows does not write it into the token, so a folder with this group in its permissions stays closed. In the console, look at the column Type.
? Its logon name is `all-staff`. In the console you find it in the OU Groups.
? `(Get-ADGroup all-staff).GroupCategory`
? It is a **Distribution** group.
! (Get-ADGroup all-staff).GroupCategory
~ ans universal: That is the scope. The category says whether it can give rights.
# A new team
## gg > AGDLP
First the role. "The auditors" is a group of people with the same job, so it is global. Next year other people will be in it, and nothing else has to change.
? In the console: right-click the OU Groups, **New**, **Group**. Global and Security are already chosen.
? In PowerShell: `New-ADGroup` with `-GroupScope Global` and `-Path`.
? `New-ADGroup GG-Audit -GroupScope Global -Path "OU=Groups,OU=Harbourline,DC=harbourline,DC=lab"`
! New-ADGroup GG-Audit -GroupScope Global -Path "OU=Groups,OU=Harbourline,DC=harbourline,DC=lab"
~ if adgroup(GG-Audit) && !adin(GG-Audit, Groups): It exists, but in the wrong place. Move it into Harbourline, Groups.
~ if adgroup(GG-Audit, DomainLocal): Domain local is for rights on a resource. This is a group of people: global. Delete it and make it again.
## people > AGDLP
Now the people. Several members are written with commas between them.
? `Add-ADGroupMember`: first the group, then `-Members`.
? `Add-ADGroupMember GG-Audit -Members sarah.hill, jason.cole`
! Add-ADGroupMember GG-Audit -Members sarah.hill, jason.cole
~ if admember(GG-Audit, sarah.hill) && !admember(GG-Audit, jason.cole): Sarah is in. Jason Cole is missing.
~ if admember(GG-Audit, jason.adm): That is Jason's administrator account. For daily work he uses `jason.cole`.
## nest > AGDLP
One line connects the role with the right. The folder on FILES01 knows only the group DL-Finance-Read, and you do not have to touch it.
? The same command. This time the member is a group.
? `Add-ADGroupMember DL-Finance-Read -Members GG-Audit`
! Add-ADGroupMember DL-Finance-Read -Members GG-Audit
~ if admember(DL-Finance-Modify, GG-Audit): That one allows changes. Paige wants them to read only. Take GG-Audit out again and use `DL-Finance-Read`.
~ if admember(GG-Audit, DL-Finance-Read): The other way round: the role goes into the right.
~ if admember(DL-Finance-Read, sarah.hill): That works, but then nobody knows why she is there. Put the group GG-Audit into it.
# It does not work!
## early > The token knows only the past
Sarah signed in this morning, before you made the group. Her token was written then, and nobody changes it afterwards. Users will call you now, and you will know the answer.
? Go to **Remote Desktop**. In the blue bar you see that Sarah is signed in.
? `dir \\files01\Finance`
? The message says: Access to the path is **denied**.
! [ws12] dir \\files01\Finance
~ if wsin(GG-Audit): You have already signed in again, so it works now. The answer is what Windows said before: Access is denied.
## again > The token knows only the past
At the new sign-in, the domain writes a fresh list of groups. Later you can check it with `whoami /groups`.
? Click **Sign out** in the blue bar.
? Sign in as `sarah.hill` with `Tide-Table-2026!`.
~ if wsuser(sarah.hill) && !wsin(GG-Audit) && admember(GG-Audit, sarah.hill): This is still the old session. Use **Sign out** first.
## read > AGDLP
Four links of a chain: Sarah, the role, the right, the folder. She has never been written into the permissions of the server.
? `dir \\files01\Finance` shows the files now.
? `type \\files01\Finance\budget-2027.csv`
? Port gets **109000**.
! [ws12] type \\files01\Finance\budget-2027.csv
~ ans 52000: That is Operations. Look at the line Port.
# An administrator in disguise
## hidden > Groups with power
Check the powerful groups often. Direct members should be a few administration accounts, each with a name that you can explain.
? `Get-ADGroupMember "Domain Admins"`. The name has a space, so it needs quotes.
? One member has the class group.
? It is **GG-Projects**.
! Get-ADGroupMember "Domain Admins"
~ ans administrator: This one is built in and always there. Look for a group.
## full > Look inside
Administrator and martin.adm are expected. The others are two people from Sales and Port who worked on a project last year. They can open every file and every computer of the company, and probably do not know it.
? The same command as in the third task.
? `Get-ADGroupMember "Domain Admins" -Recursive`
? There are **4**.
! (Get-ADGroupMember "Domain Admins" -Recursive).Count
~ ans 3: That is the first level. Open the group inside with `-Recursive`.
## out > Groups with power
Remove the group from Domain Admins, but do not delete it. Perhaps the project still uses it for something harmless. Then ask who added it. The event 4728 would have told you on the same day.
? The opposite of `Add-ADGroupMember` is `Remove-ADGroupMember`.
? `Remove-ADGroupMember "Domain Admins" -Members GG-Projects`, and confirm with Y.
! Remove-ADGroupMember "Domain Admins" -Members GG-Projects
~ if noadgroup(GG-Projects): The whole group is gone. It would have been enough to take it out of Domain Admins.
