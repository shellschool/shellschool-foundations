# Two servers, one directory
## dcs > What a domain controller is
Before you change anything in a domain, find out which servers hold it. This is also the first question of every tester, and of every attacker.
? The command begins with `Get-ADDomainController`.
? Without a filter it shows only one. Add `-Filter *`.
? `Get-ADDomainController -Filter * | Select-Object Name, Site` shows DC01 and DC02: **2**.
! Get-ADDomainController -Filter * | Select-Object Name, Site, IPv4Address
~ ans 1: Without `-Filter *` you see only the one that answers. Ask for all.
## ip > What a domain controller is
DC02 stands in Northport, in another building and another network. If HQ has no power, Northport can still work. That is the idea of two.
? The property is called IPv4Address.
? `Get-ADDomainController DC02`
? It is **10.20.8.5**.
! (Get-ADDomainController DC02).IPv4Address
~ ans 10.20.4.5: That is DC01. Look at DC02.
## kdc > Inside a domain controller
A domain controller is not one program, but a group of services that depend on each other. KDC is a word you will meet often: Key Distribution Center.
? List the services and look for the word Kerberos in the display name.
? `Get-Service | Where-Object DisplayName -like '*Key Distribution*'`
? The short name is **Kdc**.
! Get-Service | Where-Object DisplayName -like '*Key Distribution*'
~ ans ntds: That is the directory itself. Which one has Key Distribution in its name?
~ ans netlogon: This one keeps the secure channel. Look for Key Distribution.
## db > Inside a domain controller
All people, computers, groups and password hashes of the company are in one file. It is always in use, so it cannot be copied like other files. Attackers know tricks for that, and good monitoring watches for them.
? `dir C:\Windows\NTDS`
? The files that begin with edb are logs. The largest one is the database.
? It is **ntds.dit**.
! dir C:\Windows\NTDS
~ ans edb.log: That is a log of the changes. The database ends with .dit.
## share > Inside a domain controller
Every computer of the domain reads these shares, several times a day. If they are missing, no policy arrives any more.
? List the shares: `Get-SmbShare`.
? NETLOGON holds scripts. The other one has a subfolder Policies.
? It is **SYSVOL**.
! Get-SmbShare
! dir \\dc01\SYSVOL\harbourline.lab
~ ans netlogon: This one is for logon scripts. The policies are in the other one.
~ ans c$: That exists on every Windows computer. Which two are only on a domain controller?
# From the side of a laptop
## which > How a computer finds one
Lily signed in on WS-12 this morning. A domain controller checked her password, and Windows remembers which one in a variable.
? Go to the **Remote Desktop** window. The prompt there belongs to WS-12.
? `$env:LOGONSERVER`, or `nltest /dsgetdc:harbourline.lab`
? It is **DC01**.
! [ws12] $env:LOGONSERVER
! [ws12] nltest /dsgetdc:harbourline.lab
~ ans dc02: DC02 would answer if DC01 were gone. Look at `$env:LOGONSERVER` on WS-12.
~ cmd /^echo %logonserver%/i: That is the way of the old command prompt. In PowerShell: `$env:LOGONSERVER`.
## port > How a computer finds one
If people cannot sign in, ask first: does the domain controller answer at all? The table in the lesson lists the ports. LDAP is one of them.
? The command is `Test-NetConnection` with `-Port`, on WS-12.
? The port of LDAP is 389.
? `Test-NetConnection dc01 -Port 389`. TcpTestSucceeded must be True.
! [ws12] Test-NetConnection dc01 -Port 389
~ cmd /test-netconnection.*-port (88|445|636|53)\b/i: This port answers as well, but the task is about LDAP: 389.
# Roles
## roles > The five roles
Harbourline is small, so the first server got all special jobs. This is normal. Dangerous is only when nobody knows it.
? The old command is the shortest one: `netdom query fsmo`.
? Count the lines that name DC01.
? All **5** are on DC01.
! netdom query fsmo
~ ans 3: The two roles of the forest count, too: schema and domain naming.
## move > The five roles
A role can move while both servers run, and nobody notices anything. If a server is dead for ever, an administrator takes its roles by force on another one. That is called seizing.
? The command has a very long name. Type `Move-AD` and press Tab.
? First the new owner, then the role: `RIDMaster`.
? `Move-ADDirectoryServerOperationMasterRole DC02 RIDMaster`, and confirm with Y.
! Move-ADDirectoryServerOperationMasterRole DC02 RIDMaster
~ if adrole(PDCEmulator, DC02) || adrole(SchemaMaster, DC02): You moved another role as well. That works, but the task is about `RIDMaster`.
# The mail of the night
## bad > Is it healthy?
`dcdiag` asks the server the questions that an experienced administrator would ask. Without `/q` you must search the one bad line between twenty good ones.
? `dcdiag /q` prints only problems.
? Read the line that ends with "is stopped on [DC01]".
? The service **DFSR** is stopped.
! dcdiag /q
~ ans services: That is the name of the test. Which service does it complain about?
## start > Inside a domain controller
While this service rests, the files of SYSVOL are not copied. New policies would reach the computers in Northport only in part. In real life, also ask why it stopped: the System log knows more.
? A service is started with `Start-Service`, or in the window Services.
? `Start-Service DFSR`
! Start-Service DFSR
~ cmd /^start-service dfs *$/i: The name is `DFSR`, with an R for replication.
## error > Replication
DC01 and DC02 are in different sites, so they exchange changes only every 180 minutes. But this was longer ago.
? `repadmin /replsummary` has one line per server.
? The column is called largest delta: the time since the last success.
? It says 07h:00m, so **7** hours.
! repadmin /replsummary
~ ans 180: That is the plan in minutes. How long has it really been? `repadmin /replsummary`
~ ans 3: That would be the plan. Look at the column largest delta.
## sync > Replication
After an important change, for example when you disable the account of an attacker, you do not want to wait three hours until the other office knows it.
? With the command: `repadmin` and one option from the lesson.
? Or in Sites and Services: HQ, Servers, DC01, NTDS Settings, right-click the connection, **Replicate Now**.
? `repadmin /syncall`
! repadmin /syncall
~ cmd /repadmin \/replsummary/i: That shows the state. To start a replication: `repadmin /syncall`.
