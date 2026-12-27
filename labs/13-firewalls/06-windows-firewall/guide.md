# Which network is this?
## active > Three profiles
The same laptop needs few open doors in a café and some more in the office. So Windows first decides what kind of network it is in.
! Get-NetConnectionProfile
? Type `Get-NetConnectionProfile`.
? Look at the line `NetworkCategory`.
? The category is **Public**, so the profile Public counts
~ ans private: That would be the right one for the office, but look at `NetworkCategory`.
~ ans domain: Domain counts only when the computer sees the sign-in server of its company.
## enable > Three profiles
The profile that counts is the one that is off. So at this moment, there is no protection at all.
! Get-NetFirewallProfile | Format-Table Name, Enabled
! Set-NetFirewallProfile -Profile Domain,Private,Public -Enabled True
? See the state with `Get-NetFirewallProfile | Format-Table Name, Enabled`.
? The command to change it is `Set-NetFirewallProfile`, with `-Profile` and `-Enabled True`.
? `Set-NetFirewallProfile -Profile Domain,Private,Public -Enabled True`
~ if typed(/Set-NetFirewallProfile.*false/i): `False` switches it off. The task needs `True`.
~ if typed(/Set-NetFirewallProfile/i) && !fwon(): At least one profile is still off. Look with `Get-NetFirewallProfile | Format-Table Name, Enabled`.
## trust > Three profiles
In the office, a few services should be reachable. Their rules count only for the profile Private, so tell Windows where it is.
! Set-NetConnectionProfile -InterfaceAlias Ethernet -NetworkCategory Private
? `Get-NetConnectionProfile` shows the name of the network card, in `InterfaceAlias`.
? Use `Set-NetConnectionProfile` with `-NetworkCategory`.
? `Set-NetConnectionProfile -InterfaceAlias Ethernet -NetworkCategory Private`
~ if typed(/NetworkCategory +Domain/i): You cannot choose Domain yourself. Windows sets it when it sees the sign-in server. Take `Private`.
# Closing
## hole > Finding the holes
Most rules are harmless. Look for the one that has no limits: no port, no address, no program.
! Get-NetFirewallRule -Enabled True -Direction Inbound -Action Allow | Format-Table DisplayName, Profile
! Get-NetFirewallRule -DisplayName "Quick fix" | Get-NetFirewallPortFilter
? List them: `Get-NetFirewallRule -Enabled True -Direction Inbound -Action Allow | Format-Table DisplayName, Profile`. Or open the window `Windows Defender Firewall`, and there `Inbound Rules`.
? The port is in a filter: `Get-NetFirewallRule -DisplayName "..." | Get-NetFirewallPortFilter`.
? Protocol Any, ports Any, address Any, and a strange description: it is **Quick fix**
~ ans tidebrowser: This one has any port, but only for one program. Look for a rule without any limit.
~ ans hardening 2023: This rule blocks. Look for one that allows.
~ ans remote desktop - user mode (tcp-in): It is open for every address, but only for one port. There is something worse.
## close > Finding the holes
The description says "will clean up later". Later is now. If you are not sure, switch a rule off first, and delete it a week later.
! Remove-NetFirewallRule -DisplayName "Quick fix"
? `Disable-NetFirewallRule` switches a rule off, `Remove-NetFirewallRule` deletes it.
? Both take `-DisplayName`. Put a name with spaces into quotes.
? `Remove-NetFirewallRule -DisplayName "Quick fix"`
~ if fwact(Quick fix, Block): The rule blocks everything now, and block always wins. No other rule could open anything. Delete it.
~ if fwact(Quick fix, Allow) && typed(/Set-NetFirewallRule.*Quick/i): You have changed the rule, but a colleague still reaches port 135. The task wants it gone.
# Opening, but only a little
## berth > Writing rules
The program is running and listening on port 8080. Now the firewall must let the right people in: the own network, `10.20.4.0/24`.
! New-NetFirewallRule -DisplayName "Berth plan" -Direction Inbound -Protocol TCP -LocalPort 8080 -RemoteAddress LocalSubnet -Action Allow
? You need `New-NetFirewallRule` with `-Direction Inbound -Protocol TCP -LocalPort 8080 -Action Allow`.
? The own network is `-RemoteAddress LocalSubnet`, or `10.20.4.0/24`.
? `New-NetFirewallRule -DisplayName "Berth plan" -Direction Inbound -Protocol TCP -LocalPort 8080 -RemoteAddress LocalSubnet -Action Allow`
~ if fwin(10.20.30.15, 8080): The guests can reach the plan, too. The rule needs `-RemoteAddress LocalSubnet`. Change it with `Set-NetFirewallRule`.
~ if typed(/New-NetFirewallRule.*RemotePort +8080/i) && nofwin(10.20.4.22, 8080): For an inbound rule, your own port is the `-LocalPort`. The remote port is a random number on Paige's side.
~ if typed(/New-NetFirewallRule.*8080/i) && typed(/Direction +Outbound/i) && nofwin(10.20.4.22, 8080): Paige comes to you, so the direction is `Inbound`.
~ if typed(/New-NetFirewallRule.*8080/i) && nofwin(10.20.4.22, 8080): There is a rule, but Paige does not get in. Check protocol, port, address and profile in the window `Windows Defender Firewall`.
## rdp > Writing rules
Whoever has a password, could sign in to this laptop from everywhere. Only Martin needs that.
! Set-NetFirewallRule -DisplayName "Remote Desktop - User Mode (TCP-In)" -RemoteAddress 10.20.4.5
? You do not need a new rule. Change the old one with `Set-NetFirewallRule`.
? The parameter is `-RemoteAddress 10.20.4.5`.
? `Set-NetFirewallRule -DisplayName "Remote Desktop - User Mode (TCP-In)" -RemoteAddress 10.20.4.5`
~ if nofwin(10.20.4.5, 3389) && nofwin(10.20.4.22, 3389): Now nobody gets in, Martin neither. The rule must stay enabled and allow `10.20.4.5`.
~ if fwin(10.20.4.5, 3389) && fwin(10.20.4.22, 3389) && typed(/3389/): Paige still gets in. A second rule does not make the first one smaller. Change the address in the old rule.
## loser > Block always wins
Two rules talk about port 445. On this firewall, one of them is always stronger, wherever it stands.
! Get-NetFirewallRule -Action Block -Enabled True | Format-Table DisplayName, Direction
? Try it: window `Other computers`, sit down at Martin's computer, port 445.
? A block rule beats every allow rule. `Get-NetFirewallRule -Action Block -Enabled True` lists them.
? It is **Hardening 2023**
~ ans file and printer sharing (smb-in): This one allows port 445. Which rule blocks it?
## smb > Block always wins
Somebody wanted to be careful in 2023, and has blocked everybody. The good solution has only one rule: an allow rule with one address. The default does the rest.
! Disable-NetFirewallRule -DisplayName "Hardening 2023"
! Set-NetFirewallRule -DisplayName "File and Printer Sharing (SMB-In)" -RemoteAddress 10.20.4.5
? First take the block rule away: `Disable-NetFirewallRule -DisplayName "Hardening 2023"`.
? Then the allow rule must be narrower. Its name is `File and Printer Sharing (SMB-In)`.
? `Set-NetFirewallRule -DisplayName "File and Printer Sharing (SMB-In)" -RemoteAddress 10.20.4.5`
~ if fwin(10.20.4.5, 445) && fwin(10.20.4.22, 445): Martin gets in, but Paige does, too. Limit the allow rule to `10.20.4.5`.
~ if fwact(Hardening 2023, Block) && typed(/Set-NetFirewallRule.*SMB-In/i): The allow rule is right, but the block rule still wins. Switch `Hardening 2023` off.
~ if fwact(Hardening 2023, Allow): Now this rule allows port 445 for everybody. Disable it instead.
# Out, and into the log
## fax > Programs that talk outside
Outbound, everything is allowed by default, so here you need a block rule. Use the path of the program, then it does not matter which port it takes.
! New-NetFirewallRule -DisplayName "Stop FaxLink" -Direction Outbound -Program "C:\Program Files\FaxLink\faxlink.exe" -Action Block
? `New-NetFirewallRule` with `-Direction Outbound`, `-Program` and `-Action Block`.
? The path has spaces, so it needs quotes.
? `New-NetFirewallRule -DisplayName "Stop FaxLink" -Direction Outbound -Program "C:\Program Files\FaxLink\faxlink.exe" -Action Block`
~ if nofwout(C:\Program Files\Tidebrowser\browser.exe, 198.51.100.10, 443): Now the browser is blocked, too. The rule needs `-Program`, otherwise it hits every program.
~ if typed(/New-NetFirewallRule.*faxlink/i) && fwout(C:\Program Files\FaxLink\faxlink.exe, 203.0.113.99, 443): The program still gets out. Is the direction `Outbound`, the action `Block`, and the path exactly right?
~ if nofwout(C:\Program Files\FaxLink\faxlink.exe, 203.0.113.99, 443) && fwout(C:\Program Files\FaxLink\faxlink.exe, 198.51.100.10, 80): You have blocked one port or one address. The whole program should stay inside, so leave out port and address.
## log > The log
The firewall has always blocked silently. Now it should say what it does.
! Set-NetFirewallProfile -Profile Private -LogBlocked True
? The log is a setting of the profile, so the command is `Set-NetFirewallProfile`.
? The parameter is `-LogBlocked True`.
? `Set-NetFirewallProfile -Profile Private -LogBlocked True`
~ if fwlog(Public) && !fwlog(Private): You have switched on the log for Public. At the moment, Private counts.
~ if typed(/LogAllowed/i) && !fwlog(Private): `-LogAllowed` writes down what is allowed. You need `-LogBlocked`.
## scanner > The log
Every line is one packet that was thrown away. Compare source address and destination port.
! Get-Content C:\Windows\System32\LogFiles\Firewall\pfirewall.log -Tail 10
? `Get-Content C:\Windows\System32\LogFiles\Firewall\pfirewall.log -Tail 20`. If there are no lines yet, wait a few seconds.
? The fifth column is the source, the eighth is the destination port. Look for 3389.
? It is **10.20.4.77**, every three seconds. Nobody in the office knows this address, so it is time to find the computer
~ ans 10.20.4.112: This is Mary's own laptop, the destination.
~ ans 10.20.4.31: This one only looks for names, on port 137. That is normal noise in a Windows network.
~ ans 10.20.4.5: This is Martin, and he may use port 3389. Who is dropped?
## backup > netsh, export and import
Before the next person has a "quick fix", keep the good state. One file contains all rules and the settings of the three profiles.
! netsh advfirewall export C:\Backup\firewall.wfw
? The command begins with `netsh advfirewall export`.
? Then follows the whole path of the file.
? `netsh advfirewall export C:\Backup\firewall.wfw`
~ if fw-export && !(fw-export ~ /backup/i): Exported, but not into `C:\Backup`.
