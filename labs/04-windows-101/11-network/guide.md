# From the inside to the outside
## ip > The settings
Every search for a network fault starts at the same place: does this computer have an **IP address**? `ipconfig` has answered this question for thirty years.
? Type `ipconfig`, and look at the adapter called Ethernet.
? The line is called IPv4 Address.
? It is **10.20.4.112**.
~ ans 10.20.4.1: That is the default gateway, the router. The address of this laptop is two lines higher.
~ ans 255.255.255.0: That is the subnet mask. Look one line higher.
## gw > Find the fault
The **default gateway** is the router, the door to everything outside of this network. If it answers, cable and local network are fine. `ping` sends a small packet and waits for the echo.
? The address of the gateway stands in the output of `ipconfig`.
? Type `ping 10.20.4.1`.
! ping 10.20.4.1
~ cmd /^ping gateway/i: Use its address, from the last line of `ipconfig`.
## name > Find the fault
Now a server of the company. First by its name, then by its address. If only one of the two works, you know a lot about the fault.
? Two commands: `ping web01`, then `ping 10.20.4.20`.
? The name fails, the address works. So the way is fine, and nobody can translate the name.
! ping web01
! ping 10.20.4.20
~ if dns-failed == web01: The name does not work. And the address? `ping 10.20.4.20`
## dns > DNS
Names are translated by a **DNS server**. If it is wrong or dead, "the internet is broken", although everything else works. Look at which server this laptop asks.
? `Get-DnsClientServerAddress` shows it, and `ipconfig /all` as well.
? Look at the adapter Ethernet, the column ServerAddresses.
? It is **203.0.113.53**, an address from outside. Our own server is 10.20.4.2.
~ ans 10.20.4.2: That would be the right one. Which one is set now?
~ ans 10.20.4.1: That is the gateway. Look at the DNS server: `Get-DnsClientServerAddress`.
# Repair DNS
## fix > DNS
Somebody has changed this setting. With a DNS server of their own, attackers can send people to false websites, although the address looks right. Changing it back needs administrator rights.
? The command is `Set-DnsClientServerAddress`. It needs the adapter and the new address.
? In the administrator window: `Set-DnsClientServerAddress -InterfaceAlias Ethernet -ServerAddresses 10.20.4.2`
! [psadmin] Set-DnsClientServerAddress -InterfaceAlias Ethernet -ServerAddresses 10.20.4.2
~ if pserror ~ /System Error 5/: Access is denied: this needs the window PowerShell (Admin).
## res > DNS
Windows remembers old answers for a while, also the wrong ones. This memory is called the **cache**. Empty it, then ask again.
? The classic command is `ipconfig` with an option that sounds like a bathroom.
? `ipconfig /flushdns`, then `Resolve-DnsName web01`.
! ipconfig /flushdns
! Resolve-DnsName web01
~ if flushdns: Empty. Now ask for the name: `Resolve-DnsName web01`.
## web > Fetch from the web
Now the intranet works again. A web service gives its data as JSON. `Invoke-RestMethod` fetches it and makes objects of it, so you can use dots as always.
? `Invoke-RestMethod http://web01/berths` shows an object with a list in it.
? `(Invoke-RestMethod http://web01/berths).berths` shows the list. Which one has no ship?
? Berth **2** is free.
~ ans 4: That one is closed. Which one has no ship at all?
~ cmd /^curl http/i: In PowerShell 5.1, `curl` means Invoke-WebRequest. For data, `Invoke-RestMethod` is better.
## port > Find the fault
Ping only says that a computer is there. **Test-NetConnection** knocks at one port, so you learn whether the service behind it can be reached. 445 is file sharing.
? It needs a name and `-Port`.
? `Test-NetConnection files01 -Port 445`. Look at TcpTestSucceeded.
! Test-NetConnection files01 -Port 445
~ cmd /^ping .*445/i: Ping knows no ports. Use `Test-NetConnection files01 -Port 445`.
# The uninvited guest
## lis > Ports and programs
Behind each **listening port**, a program waits for visitors. Windows itself uses 135, 139, 445, and some above 49664. Everything else needs an explanation.
? `Get-NetTCPConnection -State Listen` shows all of them.
? Cross out the ports of Windows. The table is in the lesson.
? Port **4899** is left.
~ ans 445: That is file sharing, it belongs to Windows. Look for one between 1000 and 49000.
~ ans 49664: From 49664 on, these are RPC services of Windows. Look for one between 1000 and 49000.
## prog > Ports and programs
The last column, OwningProcess, is the number of the process. With it, you find the program, its folder and its command line.
? The number is 5320. Ask `Get-Process`.
? `Get-Process -Id 5320 | Select-Object Name, Path`
? It is **rsupport**, in C:\ProgramData. A tool for remote control.
~ ans 5320: That is the number. What is the name? `Get-Process -Id 5320`
## far > Ports and programs
The state **Established** means that a connection is running right now. So somebody may be watching this screen at this moment.
? `Get-NetTCPConnection -State Established`, and look for local port 4899.
? The other side stands under RemoteAddress.
? It is **198.51.100.7**, an address on the internet.
~ ans 10.20.4.17: That is the file server. Look at the line with local port 4899.
## end > Rules
End the program first, then close the door. If you only end it, it could be started again, and the firewall would still let visitors in. The rule needs the administrator window.
? `Stop-Process -Name rsupport`, then `Disable-NetFirewallRule` with `-DisplayName`.
? The name of the rule has spaces and brackets, so put it in quotes.
? `Stop-Process -Name rsupport`, then in the administrator window `Disable-NetFirewallRule -DisplayName "Remote Support (TCP-In)"`
! Stop-Process -Name rsupport
! [psadmin] Disable-NetFirewallRule -DisplayName "Remote Support (TCP-In)"
~ if noproc(rsupport.exe): The program is gone, but the door is still open. Disable the rule in the administrator window.
~ if nofwrule(Remote Support (TCP-In)): The door is closed, but the program is still running, and its connection as well. End it.
# Close the gaps
## rule > Rules
**Telnet** sends everything without encryption, also passwords. A rule for outgoing traffic makes sure that nobody uses it from here. For something that goes out, the port of the other side counts: RemotePort.
? A new rule needs a name, a direction, a protocol, a port and an action.
? `-Direction Outbound -Protocol TCP -RemotePort 23 -Action Block`
? `New-NetFirewallRule -DisplayName "Block Telnet" -Direction Outbound -Protocol TCP -RemotePort 23 -Action Block`
! [psadmin] New-NetFirewallRule -DisplayName "Block Telnet" -Direction Outbound -Protocol TCP -RemotePort 23 -Action Block
~ cmd /new-netfirewallrule(?=.*outbound)(?=.*-localport)/i: For outgoing traffic, the port of the other side counts. Use `-RemotePort 23`.
~ cmd /new-netfirewallrule(?!.*-direction)/i: Without a direction it becomes a rule for incoming traffic. Add `-Direction Outbound`.
~ cmd /new-netfirewallrule(?!.*-action)/i: Without an action it allows. Add `-Action Block`.
## pub > The firewall
The firewall has three **profiles**. Public is for networks where you trust nobody: hotels, trains, airports. It is the one that matters most for a laptop, and it is off.
? `Get-NetFirewallProfile | Select-Object Name, Enabled` shows them.
? `Set-NetFirewallProfile -Profile Public -Enabled True`, or the switch in Windows Security.
! [psadmin] Set-NetFirewallProfile -Profile Public -Enabled True
~ cmd /-enabled \$true/i: This parameter wants the word: `-Enabled True`.
