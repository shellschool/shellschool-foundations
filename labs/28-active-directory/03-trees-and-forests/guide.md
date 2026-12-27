# Three names for one domain
## dns > The names of a domain
This name looks like an address on the internet, and technically it is one. Computers use it to ask DNS for the domain controllers.
? One command shows all facts about the domain: `Get-ADDomain`.
? The property is DNSRoot.
? It is **harbourline.lab**.
! (Get-ADDomain).DNSRoot
~ ans harbourline: That is the short name. The DNS name has a dot in it.
## nb > The names of a domain
You see this name in front of a backslash: `HARBOURLINE\mary.oakley`. It comes from the time before Active Directory and is still everywhere, for example in event logs.
? It is in the same list: `Get-ADDomain`.
? The property is NetBIOSName.
? It is **HARBOURLINE**.
! (Get-ADDomain).NetBIOSName
~ ans harbourline.lab: This one has a dot. The short name has none.
## dn > Distinguished names
LDAP does not write dots. Each part of the DNS name becomes a DC, a domain component. You will need this ending in many commands of this module.
? Look for DistinguishedName in the output of `Get-ADDomain`.
? Each part of harbourline.lab gets its own `DC=`, with a comma between them.
? **DC=harbourline,DC=lab**
! (Get-ADDomain).DistinguishedName
~ ans dc=harbourline.lab: The dot disappears. Each part gets its own `DC=`.
## oudn > Distinguished names
Read it from left to right, and you walk from the folder outwards to the domain. It is the other way round than a file path.
? The command for OUs is `Get-ADOrganizationalUnit`, with a filter for the name.
? `(Get-ADOrganizationalUnit -Filter 'Name -eq "Finance"').DistinguishedName`
? **OU=Finance,OU=Staff,OU=Harbourline,DC=harbourline,DC=lab**
! (Get-ADOrganizationalUnit -Filter 'Name -eq "Finance"').DistinguishedName
~ ans ou=finance,dc=harbourline,dc=lab: Finance is not directly below the domain. Two folders are missing.
~ ans cn=finance,ou=staff,ou=harbourline,dc=harbourline,dc=lab: Almost. Finance is an organizational unit, so it begins with OU.
## cn > Distinguished names
Two kinds of folders look nearly the same in the console. Only OUs can have a Group Policy and their own administrators. The built-in ones cannot, and their name tells you.
? Show the distinguished name of the account `krbtgt`.
? `(Get-ADUser krbtgt).DistinguishedName`, then look at the part with Users.
? It says **CN**=Users.
! (Get-ADUser krbtgt).DistinguishedName
~ ans ou: Then it would be an organizational unit. Look at the output again.
# The forest
## domains > Trees and forests
A forest is not something big. Every company with one domain has a forest. Harbourline has a little more than that.
? `Get-ADForest`
? Look at the property Domains.
? There are **2**.
! (Get-ADForest).Domains
~ ans 1: The child domain counts, too. Look at `(Get-ADForest).Domains`.
~ ans 4: Trusted domains outside are not part of the forest. Only the list Domains counts.
## child > Trees and forests
The child carries the name of its parent, so both belong to one tree. In this training domain people may break things. But remember: it is inside the same forest, so it must be protected as well as the main domain.
? It is in the same list as before.
? It ends with harbourline.lab and has one more part in front.
? **training.harbourline.lab**
! (Get-ADForest).Domains
~ ans solway-ferries.example: This is another forest that we trust. The child has our own name at the end.
## level > Functional level
The servers here run Windows Server 2025, but the forest still works on the level of 2016. This is allowed, and very common after an upgrade.
? The property is ForestMode.
? `(Get-ADForest).ForestMode`
? **Windows2016Forest**
! (Get-ADForest).ForestMode
~ ans windows2016domain: That is the level of the domain. The question is about the forest.
# Doors to other companies
## trust > Trusts
Three trusts exist. One belongs to the child domain and was made automatically. Two lead out of the company. Only one of them connects two complete forests.
? `Get-ADTrust -Filter *` lists them all.
? Look for the one with ForestTransitive: True.
? It is **solway-ferries.example**.
! Get-ADTrust -Filter * | Select-Object Name, Direction, ForestTransitive
~ ans training.harbourline.lab: This one is inside our own forest.
~ ans oldport.example: ForestTransitive is False there. It is an external trust.
## dir > Trusts
Outbound means: we trust them. So accounts from Oldport are good for our servers. Think of an invitation: we have sent it, and they can come.
? Ask for this one trust: `Get-ADTrust oldport.example`.
? The property is Direction.
? It is **Outbound**.
! (Get-ADTrust oldport.example).Direction
~ ans inbound: The other way round. Read the property again, then the table in the lesson.
## gone > Keep trusts small
Nobody from Oldport has needed our servers since spring. But everyone there, and everyone who breaks in there, still counts as an authenticated user here. This is a side door that nobody guards.
? Use the window **Active Directory Domains and Trusts**.
? Right-click harbourline.lab on the right side, **Properties**, tab **Trusts**.
? Click oldport.example, then **Remove**, and confirm with **Yes**.
~ if adnotrust(solway-ferries.example): Solway belongs to the company now, and its trust is needed. Press Reset, then remove only oldport.example.
## sel > Keep trusts small
The people of Solway need two or three servers, not all of them. With selective authentication the administrator allows each group on each server. This is more work, and it is worth it.
? The same window: tab Trusts, click solway-ferries.example, then **Properties...**
? Open the tab **Authentication**.
? Choose **Selective authentication** and press **OK**.
~ if trustsel(training.harbourline.lab): That is the child domain. Do it for solway-ferries.example.
