# Can it see the domain?
## olddns > Before you join
A computer asks DNS for the domain controllers. If the DNS server is a stranger, it has never heard of harbourline.lab, and the join fails with a message about the domain that sends many people in the wrong direction.
? In the Remote Desktop window, look at the network settings of WS-30.
? `Get-DnsClientServerAddress`, or `ipconfig /all`
? The laptop asks **192.0.2.53**, a server on the internet.
! [ws12] Get-DnsClientServerAddress
~ ans 10.20.4.1: That is the gateway, the router. Look at the line DNS Servers.
~ ans 10.20.4.5: That is DC01, and it would be right. But what is set on WS-30 at the moment?
## dns > Before you join
In a company, DHCP hands out the right DNS server. This laptop got its address by hand in the workshop, so you correct it by hand.
? The command begins with `Set-DnsClientServerAddress`. It needs the name of the network card: Ethernet.
? `Set-DnsClientServerAddress -InterfaceAlias Ethernet -ServerAddresses 10.20.4.5`
! [ws12] Set-DnsClientServerAddress -InterfaceAlias Ethernet -ServerAddresses 10.20.4.5
~ if wsdns(10.20.4.1): That is the router. It does not know the domain. Use 10.20.4.5.
## find > Before you join
Always test before you change something big. If this command finds a domain controller, the join will most likely work.
? `nltest` has the option `/dsgetdc:` followed by the domain.
? `nltest /dsgetdc:harbourline.lab`
? It finds **DC01**.
! [ws12] nltest /dsgetdc:harbourline.lab
~ ans hq: That is the name of the site. Look at the line DC.
~ if tried(/dsgetdc/i) && !wsdns(10.20.4.5): ERROR_NO_SUCH_DOMAIN means: DNS does not know the domain. Correct the DNS server first.
# Join
## stage > Prepare the account
In the container Computers, no policy of an OU reaches a laptop. If the account exists in the right OU before the join, the laptop slips into it.
? Do this on DC01. In the console: open Workstations, right-click, **New**, **Computer**.
? In PowerShell: `New-ADComputer` with `-Path`.
? `New-ADComputer WS-30 -Path "OU=Workstations,OU=Harbourline,DC=harbourline,DC=lab"`
! New-ADComputer WS-30 -Path "OU=Workstations,OU=Harbourline,DC=harbourline,DC=lab"
~ if adcomp(WS-30) && adin(WS-30, Computers): It is in the container Computers. Move it: right-click, **Move...**, Workstations.
## join > Join
You need a local administrator on the laptop and an account of the domain that may add computers. The domain checks the second one. The password is asked separately, so it does not end up in the history.
? With the mouse: **System** in the blue bar, **Change...**, Domain, `harbourline.lab`.
? Or in the PowerShell of WS-30: `Add-Computer -DomainName harbourline.lab -Credential martin.adm`
? The password is `Bollard-Compass-61!`. The laptop answers that a restart is needed.
! [ws12] Add-Computer -DomainName harbourline.lab -Credential martin.adm
~ cmd /^add-computer -domainname harbourline(\.lab)? *$/i: Add the account that may do it: `-Credential martin.adm`.
~ if tried(/^add-computer/i) && !joined: Not joined yet. Is the DNS server 10.20.4.5, and did you type the password Bollard-Compass-61! exactly?
## restart > Join
Many parts of Windows read the membership only at the start. During the restart, the laptop signs in at the domain for the first time, with its own account WS-30$.
? `Restart-Computer`
? Or **System** in the blue bar, then **Restart...**
! [ws12] Restart-Computer
~ if joined && !wsjoined(): The laptop is prepared, but it has not started again. `Restart-Computer`
## signin > Sign in
Mary Oakley has never worked on this laptop, and nobody has created an account for her here. That is the point of a domain: her name and password are enough on every member.
? The Remote Desktop window shows the sign-in screen.
? The name is `mary.oakley`, the password `Tide-Table-2026!`.
? Below the button it says: Sign in to HARBOURLINE.
~ if wsuser(mary): You are the local mary, who exists only on this laptop. Sign out, and use `mary.oakley`.
## admins > Join
The join has changed two local groups. That is how the IT team gets into every computer of the company. It is also how a stolen Domain Admin account opens every computer.
? On WS-30: `Get-LocalGroupMember Administrators`
? One member begins with HARBOURLINE.
? It is **Domain Admins**.
! [ws12] Get-LocalGroupMember Administrators
~ ans domain users: This group went into the local group Users. The question is about Administrators.
# Who may do that?
## quota > Who may add computers?
Microsoft allows every user to add some computers, for convenience. The rule is hidden in an attribute of the domain object itself, so few people know it.
? On DC01, ask for the domain object by its distinguished name, and name the attribute with `-Properties`.
? `Get-ADObject "DC=harbourline,DC=lab" -Properties ms-DS-MachineAccountQuota`
? The number is **10**.
! Get-ADObject "DC=harbourline,DC=lab" -Properties ms-DS-MachineAccountQuota
~ cmd /^get-addomain\b/i: This command does not show the attribute. Use `Get-ADObject` with the name of the domain.
## noquota > Who may add computers?
With 0, only administrators and people with a delegated right can add computers. An attacker with the password of a clerk can no longer create a computer account.
? `Set-ADDomain` with `-Replace`. The value stands in a hashtable `@{ }`.
? The name has hyphens, so it needs quotes: `@{"ms-DS-MachineAccountQuota"="0"}`
? `Set-ADDomain harbourline.lab -Replace @{"ms-DS-MachineAccountQuota"="0"}`
! Set-ADDomain harbourline.lab -Replace @{"ms-DS-MachineAccountQuota"="0"}
~ cmd /replace @\{ms-/i: The hyphens need quotes: `@{"ms-DS-MachineAccountQuota"="0"}`
# When the domain does not believe the laptop
## reset > The secure channel
A colleague tidies up and clicks Reset Account. The domain now expects a new password from WS-30, but the laptop knows only the old one. A restored snapshot has the same effect.
? Open **Active Directory Users and Computers**, Harbourline, Workstations.
? Right-click WS-30, then **Reset Account**.
~ if !adcomp(WS-30): The account is gone. Press Reset, and choose Reset Account, not Delete.
## test > The secure channel
Try it: sign out, and sign in as mary.oakley. She cannot get in any more, although her password is right. A local account does not need the domain. This is why every computer needs a local administrator.
? Click **Sign out** in the blue bar. Then sign in with `WS-30\mary` and `shellschool`.
? Type `Test-ComputerSecureChannel`.
? It answers **False**.
! [ws12] Test-ComputerSecureChannel
~ ans true: Then the reset has not been done yet, or you asked on DC01. Ask on WS-30, after Reset Account.
## repair > The secure channel
Both sides agree on a new password, and nothing else changes: no restart, no new account, all files and rights stay. The domain wants to know who asks for it, so you need an account of the domain again.
? The same command has the options `-Repair` and `-Credential`.
? `Test-ComputerSecureChannel -Repair -Credential martin.adm`
? The password is `Bollard-Compass-61!`. The answer must be True.
! [ws12] Test-ComputerSecureChannel -Repair -Credential martin.adm
~ cmd /test-computersecurechannel -repair *$/i: Add an account that may do it: `-Credential martin.adm`.
