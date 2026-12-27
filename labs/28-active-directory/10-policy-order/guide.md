# Five minutes or ten?
## first > Last one wins
The console has already worked out the order for you. The list shows everything that reaches this OU, the winner at the top.
? Click the OU Finance, then the tab **Group Policy Inheritance**.
? In PowerShell: `Get-GPInheritance -Target "OU=Finance,OU=Staff,OU=Harbourline,DC=harbourline,DC=lab"`
? It is **Finance Strict**.
! (Get-GPInheritance -Target "OU=Finance,OU=Staff,OU=Harbourline,DC=harbourline,DC=lab").InheritedGpoLinks
~ ans default domain policy: That is the weakest one here, at the bottom of the list. Precedence 1 is at the top.
## value > Last one wins
Staff says 600, Finance says 300. Paige lies in Finance, which is closer to her. So 300 is written last.
? In the Remote Desktop window, ask the registry of Paige.
? `Get-ItemProperty "HKCU:\Software\Policies\Microsoft\Windows\Control Panel\Desktop"`
? It is **300**.
! [ws12] Get-ItemProperty "HKCU:\Software\Policies\Microsoft\Windows\Control Panel\Desktop"
~ ans 600: That is the rule of Staff. Finance is closer to Paige.
~ ans 5: In minutes, yes. The value is in seconds.
# The missing rule
## denied > Why does it not arrive?
Always begin on the computer of the person who complains. The output tells you not only what was applied, but also what was refused, and why.
? On WS-14: `gpresult /r`
? Read the part "were not applied because they were filtered out".
? Next to Denied (Security) stands **USB Block**.
! [ws12] gpresult /r
~ ans updates at night: That one is Not Applied (Empty). It has nothing for users. Look for Denied (Security).
## who > Security filtering
Denied (Security) means: this account does not have the permission to apply the policy. So look at the list of those who have it.
? In the console: click USB Block, tab **Scope**, Security Filtering.
? In PowerShell: `Get-GPPermission "USB Block" -All`. Look for GpoApply.
? It is **GG-Port**.
! Get-GPPermission "USB Block" -All
~ ans authenticated users: They may only read it. That is needed, but it is not enough. Who may apply it?
## add > Security filtering
The rule was made for the port and forgotten for everybody else. Finance with its payment data needs it even more.
? In the console: tab Scope, **Add...**, `GG-Finance`.
? In PowerShell: `Set-GPPermission` with `-PermissionLevel GpoApply`.
? `Set-GPPermission "USB Block" -TargetName GG-Finance -TargetType Group -PermissionLevel GpoApply`
! Set-GPPermission "USB Block" -TargetName GG-Finance -TargetType Group -PermissionLevel GpoApply
~ if gpread(USB Block, GG-Finance) && !gpapply(USB Block, GG-Finance): They can read it now. The level must be `GpoApply`.
~ if !gpread(USB Block, Authenticated Users): Without Read for Authenticated Users, the computers cannot fetch the policy any more. Give it back on the tab Delegation.
## usb > Why does it not arrive?
Paige has been in the group GG-Finance for years, so a refresh is enough. If the group were new, she would have to sign in again.
? On WS-14.
? `gpupdate /force`
! [ws12] gpupdate /force
~ if !gpapply(USB Block, GG-Finance): GG-Finance may not apply it yet.
# No exceptions
## enf > Two exceptions
A normal link is a suggestion that a department can overwrite. An enforced link is an order. You set it at the link, not at the GPO itself.
? In the console: open Staff, right-click the link Staff Screen Lock, **Enforced**.
? In PowerShell: `Set-GPLink` with `-Enforced Yes`.
? `Set-GPLink "Staff Screen Lock" -Target "OU=Staff,OU=Harbourline,DC=harbourline,DC=lab" -Enforced Yes`
! Set-GPLink "Staff Screen Lock" -Target "OU=Staff,OU=Harbourline,DC=harbourline,DC=lab" -Enforced Yes
~ if gpenf(Finance Strict, Finance): That makes the exception stronger. Enforce the rule of Staff instead.
## ten > Two exceptions
Finance Strict still exists and still says 300. But the enforced policy is applied after it. The other settings of Finance Strict keep working.
? The same command as before, on WS-14.
? `gpupdate /force`
! [ws12] gpupdate /force
~ if !gpenf(Staff Screen Lock, Staff): The link is not enforced yet.
## block > Two exceptions
An OU with this switch is like a door with the sign: no advertising. The console marks it with (!).
? Look at the tree in the console, below Staff.
? Or ask each OU for GpoInheritanceBlocked with `Get-GPInheritance`.
? It is **Sales**.
! Get-GPInheritance -Target "OU=Sales,OU=Staff,OU=Harbourline,DC=harbourline,DC=lab"
~ ans finance: Finance overwrites a value, but it lets everything in. Which one has the mark (!)?
## spite > Two exceptions
Because of the block, Sales has not received the rule about USB sticks or the night updates. One policy still comes through since your last change.
? Click Sales, tab **Group Policy Inheritance**.
? Only one line is left. It says Enforced.
? It is **Staff Screen Lock**.
! (Get-GPInheritance -Target "OU=Sales,OU=Staff,OU=Harbourline,DC=harbourline,DC=lab").InheritedGpoLinks
~ ans default domain policy: This one is blocked like the others. Look at the tab Group Policy Inheritance of Sales.
## open > Two exceptions
Such blocks are often made for one afternoon of testing. After that, every new rule of the company silently misses this department.
? In the console: right-click Sales, **Block Inheritance** removes the mark.
? In PowerShell: `Set-GPInheritance` with `-IsBlocked No`.
? `Set-GPInheritance -Target "OU=Sales,OU=Staff,OU=Harbourline,DC=harbourline,DC=lab" -IsBlocked No`
! Set-GPInheritance -Target "OU=Sales,OU=Staff,OU=Harbourline,DC=harbourline,DC=lab" -IsBlocked No
# Order and place
## order > Last one wins
Both are linked to the same OU, so the level is no help. The list is applied from the bottom to the top, and number 1 has the last word.
? In the console: click Operations. On the first tab, choose Winter Wallpaper, then **Move link up**.
? In PowerShell: `Set-GPLink` with `-Order 1`.
? `Set-GPLink "Winter Wallpaper" -Target "OU=Operations,OU=Staff,OU=Harbourline,DC=harbourline,DC=lab" -Order 1`
! Set-GPLink "Winter Wallpaper" -Target "OU=Operations,OU=Staff,OU=Harbourline,DC=harbourline,DC=lab" -Order 1
## place > People or computers
There are only user accounts below Staff. A computer setting finds nobody there who could use it. gpresult called it Empty for Paige.
? The laptops are in Harbourline, Workstations.
? In the console: right-click Workstations, **Link an Existing GPO...**
? `New-GPLink "Updates at Night" -Target "OU=Workstations,OU=Harbourline,DC=harbourline,DC=lab"`
! New-GPLink "Updates at Night" -Target "OU=Workstations,OU=Harbourline,DC=harbourline,DC=lab"
~ if gplink(Updates at Night, Servers): Servers restart at night then, too. The task is about workstations.
