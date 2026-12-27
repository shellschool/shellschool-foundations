# Windows Defender Firewall

## What you'll learn
- What the profiles Domain, Private and Public are for
- To find dangerous rules among many harmless ones
- To write rules for ports, addresses and programs
- Why the order of the rules does not matter here
- To read the log and to save your work

## Three profiles
Every Windows computer has a firewall of its own, the **Windows Defender Firewall**. A laptop meets many networks, so the firewall has three sets of settings, called **profiles**:

| Profile | When it counts |
|---|---|
| **Domain** | the computer sees the sign-in server of its company. Windows chooses this itself |
| **Private** | a network that you trust, such as at home or in a small office |
| **Public** | everything else: hotel, café, train |

Only one profile counts for each connected network. The category of the network decides which one:

```
Get-NetConnectionProfile
Set-NetConnectionProfile -InterfaceAlias Ethernet -NetworkCategory Private
```

And this shows whether the firewall is on:

```
Get-NetFirewallProfile | Format-Table Name, Enabled
Set-NetFirewallProfile -Profile Domain,Private,Public -Enabled True
```

Do not switch the firewall off "for a test". If something does not work, add a rule. Attackers switch it off, too, so a firewall that is off is a sign that you should follow.

## Finding the holes
By default, everything **inbound** is blocked, and everything **outbound** is allowed. Programs add rules during their installation, and people add rules when they are in a hurry. After some years there are hundreds.

```
Get-NetFirewallRule -Enabled True -Direction Inbound -Action Allow |
    Format-Table DisplayName, Profile
```

The rule itself does not show its port. Port, address and program are stored in **filters**, and you get them through the pipeline:

```
Get-NetFirewallRule -DisplayName "Quick fix" | Get-NetFirewallPortFilter
Get-NetFirewallRule -DisplayName "Quick fix" | Get-NetFirewallAddressFilter
Get-NetFirewallRule -DisplayName "Quick fix" | Get-NetFirewallApplicationFilter
```

It also works the other way round. This finds all rules for port 3389:

```
Get-NetFirewallPortFilter | Where-Object LocalPort -eq 3389 | Get-NetFirewallRule
```

A rule is dangerous when three times **Any** comes together: any port, any address, any program.

If you prefer windows: `wf.msc` opens **Windows Defender Firewall with Advanced Security**. It shows the same rules as a table.

## Writing rules
```
New-NetFirewallRule -DisplayName "Berth plan" -Direction Inbound `
    -Protocol TCP -LocalPort 8080 -RemoteAddress LocalSubnet -Action Allow
```

| Parameter | Meaning |
|---|---|
| `-Direction` | `Inbound` or `Outbound` |
| `-LocalPort` | the port on this computer. Used for inbound rules |
| `-RemotePort` | the port of the other side. Used for outbound rules |
| `-RemoteAddress` | an address, a network, or a word such as `LocalSubnet`, the own network |
| `-Program` | the full path of the program |
| `-Profile` | in which profiles the rule counts. Without it: in all |

`Set-NetFirewallRule` changes a rule, `Disable-NetFirewallRule` switches it off, `Remove-NetFirewallRule` deletes it. Switching off is the careful way: if somebody complains tomorrow, you can switch it on again.

**Remote Desktop** on port 3389 deserves special care. An open Remote Desktop is one of the most common ways into a company. Allow it from single addresses only, never from the internet.

## Block always wins
On many firewalls, the first matching rule decides. Windows is different. It looks at **all** rules that fit:

1. Is there a **block** rule among them? Then the packet is blocked.
2. Otherwise, is there an **allow** rule? Then it is allowed.
3. Otherwise, the default counts.

So "allow Martin, block the rest" does not work with two rules. The block rule also hits Martin. You need only one rule: allow, with the address of Martin. The rest is blocked by the default anyway.

## Programs that talk outside
Outbound rules are used less often, but they are useful. You can stop a single program, whatever port it uses:

```
New-NetFirewallRule -DisplayName "Stop X" -Direction Outbound `
    -Program "C:\Program Files\X\x.exe" -Action Block
```

This is also a good emergency brake when a computer has caught malware. But it is only a brake: malware that has administrator rights can change the rules.

## The log
Without a log you do not know what the firewall has blocked. It is off by default:

```
Set-NetFirewallProfile -Profile Private -LogBlocked True
Get-Content C:\Windows\System32\LogFiles\Firewall\pfirewall.log -Tail 20
```

The line `#Fields` at the top names the columns:

```
2026-11-18 09:31:07 DROP TCP 10.20.4.77 10.20.4.112 51544 3389 52 S ... RECEIVE
```

Date, time, action, protocol, source, destination, source port, destination port. `RECEIVE` is inbound, `SEND` is outbound. One address that tries the same port again and again, or many ports one after the other, is worth a question.

`Select-String` finds lines: `Get-Content ... | Select-String "DROP TCP"`.

## netsh, export and import
`netsh advfirewall` is older than the PowerShell commands, and works in every version of Windows. You will meet it in many scripts:

```
netsh advfirewall show allprofiles
netsh advfirewall firewall show rule name="Berth plan"
netsh advfirewall export C:\Backup\firewall.wfw
netsh advfirewall import C:\Backup\firewall.wfw
netsh advfirewall reset
```

Export before every larger change. `reset` brings back the state of the installation, and throws all your rules away.

In a company, the rules come from the domain through **group policy**. Then they are the same everywhere, and a local mistake cannot open a hole.

## Walkthrough
1. `Get-NetConnectionProfile`: the category is Public.
2. `Set-NetFirewallProfile -Profile Domain,Private,Public -Enabled True`.
3. `Set-NetConnectionProfile -InterfaceAlias Ethernet -NetworkCategory Private`.
4. `Get-NetFirewallRule -Enabled True -Direction Inbound -Action Allow`, then the port filter of each: `Quick fix` has Any everywhere.
5. `Remove-NetFirewallRule -DisplayName "Quick fix"`.
6. `New-NetFirewallRule -DisplayName "Berth plan" -Direction Inbound -Protocol TCP -LocalPort 8080 -RemoteAddress LocalSubnet -Action Allow`.
7. `Set-NetFirewallRule -DisplayName "Remote Desktop - User Mode (TCP-In)" -RemoteAddress 10.20.4.5`.
8. `Get-NetFirewallRule -Action Block -Enabled True`: `Hardening 2023`.
9. Disable `Hardening 2023`, and set `-RemoteAddress 10.20.4.5` for `File and Printer Sharing (SMB-In)`.
10. `New-NetFirewallRule -DisplayName "Stop FaxLink" -Direction Outbound -Program "C:\Program Files\FaxLink\faxlink.exe" -Action Block`.
11. `Set-NetFirewallProfile -Profile Private -LogBlocked True`.
12. `Get-Content C:\Windows\System32\LogFiles\Firewall\pfirewall.log -Tail 10`: `10.20.4.77`.
13. `netsh advfirewall export C:\Backup\firewall.wfw`.

## Further reading
- [Microsoft Learn: Windows Firewall overview](https://learn.microsoft.com/en-us/windows/security/operating-system-security/network-security/windows-firewall/)
- [Microsoft Learn: New-NetFirewallRule](https://learn.microsoft.com/en-us/powershell/module/netsecurity/new-netfirewallrule)
- [Microsoft Learn: netsh advfirewall](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/netsh-advfirewall)
- [NIST SP 800-41: Guidelines on Firewalls and Firewall Policy](https://csrc.nist.gov/pubs/sp/800/41/r1/final)
