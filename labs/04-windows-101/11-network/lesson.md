# Network and firewall

## What you'll learn
- How to read the network settings
- How to find a fault step by step
- Which program is behind an open port
- How the Windows firewall works

## The settings
| You want to know | PowerShell | Classic |
|---|---|---|
| Address, gateway, DNS | `Get-NetIPConfiguration` | `ipconfig /all` |
| Only the address | `Get-NetIPAddress` | `ipconfig` |
| The adapters | `Get-NetAdapter` | |
| The DNS server | `Get-DnsClientServerAddress` | `ipconfig /all` |
| Neighbours | `Get-NetNeighbor` | `arp -a` |
| Routes | `Get-NetRoute` | `route print` |

| Word | Means |
|---|---|
| **IP address** | The number of this computer in the network |
| **Default gateway** | The router, the way out |
| **DNS server** | Translates names into addresses |
| **DHCP** | Hands out all of this automatically |

An address that starts with `169.254` means: no DHCP server answered.

## Find the fault
Go from the inside to the outside, and stop where it breaks:

| Step | Test | If it fails |
|---|---|---|
| 1 | `ipconfig`: is there an address? | Cable, Wi-Fi, DHCP |
| 2 | `ping` the gateway | The local network |
| 3 | `ping` an address farther away | The router, the line |
| 4 | `ping` a **name** | **DNS** |
| 5 | `Test-NetConnection name -Port 443` | A firewall, or the service is down |

Some computers do not answer to ping on purpose. Then step 5 tells you more.

## DNS
```
Resolve-DnsName web01
nslookup web01
ipconfig /flushdns
Set-DnsClientServerAddress -InterfaceAlias Ethernet -ServerAddresses 10.20.4.2
```
Windows remembers answers in a **cache**. After a change, empty it.

Whoever controls your DNS server controls where you go. Malware and hacked routers change this setting, so that `bank.example` leads somewhere else. A DNS server that you do not know is a serious finding.

The file `C:\Windows\System32\drivers\etc\hosts` comes before DNS. It is worth a look, too.

## Ports and programs
```
Get-NetTCPConnection -State Listen
Get-NetTCPConnection -State Established
Get-Process -Id (Get-NetTCPConnection -LocalPort 445 -State Listen).OwningProcess
netstat -ano
```

| State | Means |
|---|---|
| Listen | A program waits for visitors |
| Established | A connection is running |
| TimeWait, CloseWait | It is ending |

| Port | Usually |
|---|---|
| 135 | RPC |
| 139, 445 | File sharing (SMB) |
| 3389 | Remote Desktop |
| 5985, 5986 | Remote management (WinRM) |
| 49664 and up | RPC services of Windows |

`0.0.0.0` means: reachable on every address of this computer. `127.0.0.1` means: only from this computer itself.

## The firewall
**Windows Defender Firewall** checks every connection. By default, nothing comes in without a rule, and everything may go out.

There are three **profiles**, one for each kind of network:

| Profile | For |
|---|---|
| Domain | A company network with a domain |
| Private | A network you trust, for example at home |
| Public | Hotels, trains, cafés. The strictest one |

```
Get-NetFirewallProfile | Select-Object Name, Enabled
Set-NetFirewallProfile -Profile Public -Enabled True
```

## Rules
A **rule** has a direction, an action and conditions.

```
Get-NetFirewallRule -Direction Inbound -Enabled True | Format-Table DisplayName, Action
Get-NetFirewallRule -DisplayName "Remote Support*" | Get-NetFirewallPortFilter
Disable-NetFirewallRule -DisplayName "Remote Support (TCP-In)"
New-NetFirewallRule -DisplayName "Block Telnet" -Direction Outbound -Protocol TCP -RemotePort 23 -Action Block
```

| For | You need |
|---|---|
| Something coming in | `-Direction Inbound -LocalPort 443` |
| Something going out | `-Direction Outbound -RemotePort 23` |
| One program | `-Program C:\path\app.exe` |
| Certain computers | `-RemoteAddress 10.20.4.0/24` |

If one rule allows and another blocks, **Block wins**.

Never switch the whole firewall off to test something. Make a narrow rule, and delete it afterwards. Malware adds rules as well, so read the list from time to time.

## Fetch from the web
`Invoke-WebRequest` gets a page or a file. `Invoke-RestMethod` gets data, and turns JSON into objects at once:
```
(Invoke-RestMethod http://web01/berths).berths
```

## Walkthrough
1. `ipconfig`: 10.20.4.112
2. `ping 10.20.4.1`
3. `ping web01` fails, `ping 10.20.4.20` works
4. `Get-DnsClientServerAddress`: 203.0.113.53
5. Administrator: `Set-DnsClientServerAddress -InterfaceAlias Ethernet -ServerAddresses 10.20.4.2`
6. `ipconfig /flushdns`, `Resolve-DnsName web01`
7. `(Invoke-RestMethod http://web01/berths).berths`: 2
8. `Test-NetConnection files01 -Port 445`
9. `Get-NetTCPConnection -State Listen`: 4899
10. `Get-Process -Id 5320`: rsupport
11. `Get-NetTCPConnection -State Established`: 198.51.100.7
12. `Stop-Process -Name rsupport`, administrator: `Disable-NetFirewallRule -DisplayName "Remote Support (TCP-In)"`
13. `New-NetFirewallRule -DisplayName "Block Telnet" -Direction Outbound -Protocol TCP -RemotePort 23 -Action Block`
14. `Set-NetFirewallProfile -Profile Public -Enabled True`

## Further reading
- [Test-NetConnection](https://learn.microsoft.com/en-us/powershell/module/nettcpip/test-netconnection)
- [Windows Firewall](https://learn.microsoft.com/en-us/windows/security/operating-system-security/network-security/windows-firewall/)
- [MITRE ATT&CK: Remote Access Tools](https://attack.mitre.org/techniques/T1219/)
