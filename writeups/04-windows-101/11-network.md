# Network and firewall

The web does not work, a program is listening that nobody ordered, and the firewall has a hole. Repair all three.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/04-windows-101/11-network) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## From the inside to the outside

### 1. Which IP address does this laptop have?

Every search for a network fault starts at the same place: does this computer have an **IP address**? `ipconfig` has answered this question for thirty years.

- Type `ipconfig`, and look at the adapter called Ethernet.
- The line is called IPv4 Address.

**Answer:** `10.20.4.112`

### 2. Is the way out open? Ping the default gateway

The **default gateway** is the router, the door to everything outside of this network. If it answers, cable and local network are fine. `ping` sends a small packet and waits for the echo.

```
ping 10.20.4.1
```

### 3. Ping `web01` by its name, then by its address `10.20.4.20`. What is the difference?

Now a server of the company. First by its name, then by its address. If only one of the two works, you know a lot about the fault.

```
ping web01
ping 10.20.4.20
```

### 4. So names are the problem. Which DNS server is this laptop using?

Names are translated by a **DNS server**. If it is wrong or dead, "the internet is broken", although everything else works. Look at which server this laptop asks.

- `Get-DnsClientServerAddress` shows it, and `ipconfig /all` as well.
- Look at the adapter Ethernet, the column ServerAddresses.

**Answer:** `203.0.113.53`

## Repair DNS

### 5. This server is not ours. Set the right one: `10.20.4.2`

Somebody has changed this setting. With a DNS server of their own, attackers can send people to false websites, although the address looks right. Changing it back needs administrator rights.

```
[psadmin] Set-DnsClientServerAddress -InterfaceAlias Ethernet -ServerAddresses 10.20.4.2
```

### 6. Empty the DNS cache, and look up `web01`

Windows remembers old answers for a while, also the wrong ones. This memory is called the **cache**. Empty it, then ask again.

```
ipconfig /flushdns
Resolve-DnsName web01
```

### 7. Fetch `http://web01/berths`. Which berth is free?

Now the intranet works again. A web service gives its data as JSON. `Invoke-RestMethod` fetches it and makes objects of it, so you can use dots as always.

- `Invoke-RestMethod http://web01/berths` shows an object with a list in it.
- `(Invoke-RestMethod http://web01/berths).berths` shows the list. Which one has no ship?

**Answer:** `2`

### 8. Can this laptop reach file sharing on `files01`? Test port 445

Ping only says that a computer is there. **Test-NetConnection** knocks at one port, so you learn whether the service behind it can be reached. 445 is file sharing.

```
Test-NetConnection files01 -Port 445
```

## The uninvited guest

### 9. One listening port does not belong to Windows. Which one?

Behind each **listening port**, a program waits for visitors. Windows itself uses 135, 139, 445, and some above 49664. Everything else needs an explanation.

- `Get-NetTCPConnection -State Listen` shows all of them.
- Cross out the ports of Windows. The table is in the lesson.

**Answer:** `4899`

### 10. Which program is behind it?

The last column, OwningProcess, is the number of the process. With it, you find the program, its folder and its command line.

- The number is 5320. Ask `Get-Process`.
- `Get-Process -Id 5320 | Select-Object Name, Path`

**Answer:** `rsupport`

### 11. Somebody is connected to it right now. From which address?

The state **Established** means that a connection is running right now. So somebody may be watching this screen at this moment.

- `Get-NetTCPConnection -State Established`, and look for local port 4899.
- The other side stands under RemoteAddress.

**Answer:** `198.51.100.7`

### 12. End this program, and switch off the firewall rule that lets it in

End the program first, then close the door. If you only end it, it could be started again, and the firewall would still let visitors in. The rule needs the administrator window.

```
Stop-Process -Name rsupport
[psadmin] Disable-NetFirewallRule -DisplayName "Remote Support (TCP-In)"
```

## Close the gaps

### 13. Nobody here may use Telnet. Block TCP port 23 for outgoing connections

**Telnet** sends everything without encryption, also passwords. A rule for outgoing traffic makes sure that nobody uses it from here. For something that goes out, the port of the other side counts: RemotePort.

```
[psadmin] New-NetFirewallRule -DisplayName "Block Telnet" -Direction Outbound -Protocol TCP -RemotePort 23 -Action Block
```

### 14. For one kind of network, the firewall is off. Switch it on

The firewall has three **profiles**. Public is for networks where you trust nobody: hotels, trains, airports. It is the one that matters most for a laptop, and it is off.

```
[psadmin] Set-NetFirewallProfile -Profile Public -Enabled True
```
