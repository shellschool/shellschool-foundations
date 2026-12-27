# DNS and sites in a domain

Without DNS nobody finds the domain. Read the service records, throw out the ghost of a dead server, add new names, and tell a new office which domain controller is near.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/28-active-directory/08-dns-and-sites) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Reading names

### 1. How many **forward** lookup zones are on DC01?

The first look into a DNS server is always the same: which zones does it look after? The count in the console and in PowerShell must agree.

- Open **Forward Lookup Zones** in the DNS Manager.
- In PowerShell: `Get-DnsServerZone`. Do not count the reverse zone.

**Answer:** `2`

### 2. Which address does the name `files01` have?

The simplest question that DNS can answer. If this works, the server is alive and the zone is readable.

- `nslookup files01`, or `Resolve-DnsName files01`

**Answer:** `10.20.4.17`

### 3. Ask for the service `_kerberos._tcp.dc._msdcs.harbourline.lab`. On which port does it run?

Now you ask like a laptop that has never seen this network. The name begins with an underscore, so that it never collides with the name of a computer.

- You must say which type you want: `-Type SRV`.
- `Resolve-DnsName _kerberos._tcp.dc._msdcs.harbourline.lab -Type SRV`

**Answer:** `88`

## A ghost

### 4. Now ask for `_ldap._tcp.dc._msdcs.harbourline.lab`. One of the servers was scrapped last year. Which one?

Every client gets this list and tries the servers on it. If one of them is dead, every third attempt waits for an answer that never comes. This is what Owen notices.

- `Resolve-DnsName _ldap._tcp.dc._msdcs.harbourline.lab -Type SRV`
- Compare with `Get-ADDomainController -Filter *`.

**Answer:** `dc03`

### 5. Delete the record of this dead server

The three records have the same name and differ only in the target. So choose carefully. If you delete the wrong one, restart Netlogon on that server, and it writes its records again.

```
Get-DnsServerResourceRecord -ZoneName _msdcs.harbourline.lab -RRType SRV | Where-Object RecordData -match dc03 | Remove-DnsServerResourceRecord -ZoneName _msdcs.harbourline.lab -Force
```

## New names

### 6. The crane has a computer now. Create the host record `crane01` with the address `10.20.8.60`

Members of the domain register themselves. The computer of the crane runs another system and does not, so you create its record by hand.

```
Add-DnsServerResourceRecordA -Name crane01 -ZoneName harbourline.lab -IPv4Address 10.20.8.60
```

### 7. `wiki.harbourline.lab` should lead to `files01`. Create an alias (CNAME)

An alias says: ask for the other name instead. If files01 gets a new address one day, the wiki follows by itself.

```
Add-DnsServerResourceRecordCName -Name wiki -HostNameAlias files01.harbourline.lab -ZoneName harbourline.lab
```

## An open door

### 8. Which **dynamic updates** does the zone `harbourline.lab` accept at the moment?

Computers write their own records. The question is whether the server asks who they are. Somebody once changed this setting, perhaps for an old printer.

- In the DNS Manager: right-click the zone, **Properties**, tab General.
- `(Get-DnsServerZone harbourline.lab).DynamicUpdate`

**Answer:** `nonsecureandsecure`

### 9. Allow only secure updates

From now on a computer proves with Kerberos who it is, and it can change only its own record. The old printer needs a record made by hand.

```
Set-DnsServerPrimaryZone harbourline.lab -DynamicUpdate Secure
```

## The new office

### 10. On **SQ-01** in Southquay: ask for the site of this computer. Which error name do you get?

SQ-01 works in a network that Active Directory does not know. Nobody has told it where 10.20.12.0/24 is, so it cannot tell the laptop which server is near.

- Go to the Remote Desktop window. This time it leads to SQ-01.
- `nltest /dsgetsite`

**Answer:** `error_no_sitename`

### 11. Southquay is close to Northport. Connect the subnet `10.20.12.0/24` with the site `Northport`

Southquay is too small for its own domain controller. The line to Northport is short and fast, so its computers should use DC02.

```
New-ADReplicationSubnet -Name "10.20.12.0/24" -Site Northport
```

### 12. Ask again on SQ-01: which domain controller does it find now?

The laptop asks again, and this time the domain knows the way. Nobody had to touch the laptop itself.

- On SQ-01: `nltest /dsgetdc:harbourline.lab`
- Look at the lines DC and Our Site Name.

**Answer:** `dc02`
