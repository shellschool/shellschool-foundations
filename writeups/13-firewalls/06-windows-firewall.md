# Windows Defender Firewall

Mary's laptop shows its doors to every network it visits. Switch its firewall on, find the hole that somebody left behind, open exactly one port for the colleagues, and read in the log who is knocking.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/13-firewalls/06-windows-firewall) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Which network is this?

### 1. `Get-NetConnectionProfile` shows the network and its category. Which **profile** counts at the moment?

The same laptop needs few open doors in a café and some more in the office. So Windows first decides what kind of network it is in.

- Type `Get-NetConnectionProfile`.
- Look at the line `NetworkCategory`.

**Answer:** `public`

### 2. `Get-NetFirewallProfile` shows that exactly this one is switched off. Switch the firewall **on**, for all three profiles

The profile that counts is the one that is off. So at this moment, there is no protection at all.

```
Get-NetFirewallProfile | Format-Table Name, Enabled
Set-NetFirewallProfile -Profile Domain,Private,Public -Enabled True
```

### 3. The laptop is in the office now, and this network is trusted. Set its category to **Private**

In the office, a few services should be reachable. Their rules count only for the profile Private, so tell Windows where it is.

```
Set-NetConnectionProfile -InterfaceAlias Ethernet -NetworkCategory Private
```

## Closing

### 4. One enabled inbound rule allows everything: every program, every port, every address. What is its **DisplayName**?

Most rules are harmless. Look for the one that has no limits: no port, no address, no program.

- List them: `Get-NetFirewallRule -Enabled True -Direction Inbound -Action Allow | Format-Table DisplayName, Profile`. Or open the window `Windows Defender Firewall`, and there `Inbound Rules`.
- The port is in a filter: `Get-NetFirewallRule -DisplayName "..." | Get-NetFirewallPortFilter`.

**Answer:** `quick fix`

### 5. Nobody remembers why. Remove this rule, or switch it off

The description says "will clean up later". Later is now. If you are not sure, switch a rule off first, and delete it a week later.

```
Remove-NetFirewallRule -DisplayName "Quick fix"
```

## Opening, but only a little

### 6. Paige needs the berth plan. Allow **TCP 8080** from the own network only. Then test it in the window `Other computers`: Paige gets in, the guest Wi-Fi does not

The program is running and listening on port 8080. Now the firewall must let the right people in: the own network, `10.20.4.0/24`.

```
New-NetFirewallRule -DisplayName "Berth plan" -Direction Inbound -Protocol TCP -LocalPort 8080 -RemoteAddress LocalSubnet -Action Allow
```

### 7. Remote Desktop listens to the whole world. Change the rule `Remote Desktop - User Mode (TCP-In)`, so that only Martin gets in, from `10.20.4.5`

Whoever has a password, could sign in to this laptop from everywhere. Only Martin needs that.

```
Set-NetFirewallRule -DisplayName "Remote Desktop - User Mode (TCP-In)" -RemoteAddress 10.20.4.5
```

### 8. Martin's backup needs port 445. There is an enabled rule that allows it, but he does not get in! Which **other rule** wins?

Two rules talk about port 445. On this firewall, one of them is always stronger, wherever it stands.

- Try it: window `Other computers`, sit down at Martin's computer, port 445.
- A block rule beats every allow rule. `Get-NetFirewallRule -Action Block -Enabled True` lists them.

**Answer:** `hardening 2023`

### 9. Repair it: port 445 for `10.20.4.5`, and for nobody else

Somebody wanted to be careful in 2023, and has blocked everybody. The good solution has only one rule: an allow rule with one address. The default does the rest.

```
Disable-NetFirewallRule -DisplayName "Hardening 2023"
Set-NetFirewallRule -DisplayName "File and Printer Sharing (SMB-In)" -RemoteAddress 10.20.4.5
```

## Out, and into the log

### 10. An old program, `C:\Program Files\FaxLink\faxlink.exe`, still talks to the internet. Block it **outbound**, the whole program

Outbound, everything is allowed by default, so here you need a block rule. Use the path of the program, then it does not matter which port it takes.

```
New-NetFirewallRule -DisplayName "Stop FaxLink" -Direction Outbound -Program "C:\Program Files\FaxLink\faxlink.exe" -Action Block
```

### 11. Let the active profile write **dropped** packets into the log

The firewall has always blocked silently. Now it should say what it does.

```
Set-NetFirewallProfile -Profile Private -LogBlocked True
```

### 12. Wait some seconds, and read `C:\Windows\System32\LogFiles\Firewall\pfirewall.log`. Which address knocks at port `3389`, again and again?

Every line is one packet that was thrown away. Compare source address and destination port.

- `Get-Content C:\Windows\System32\LogFiles\Firewall\pfirewall.log -Tail 20`. If there are no lines yet, wait a few seconds.
- The fifth column is the source, the eighth is the destination port. Look for 3389.

**Answer:** `10.20.4.77`

### 13. The rules are good now. Save all of them in a file in `C:\Backup`, with `netsh advfirewall export`

Before the next person has a "quick fix", keep the good state. One file contains all rules and the settings of the three profiles.

```
netsh advfirewall export C:\Backup\firewall.wfw
```
