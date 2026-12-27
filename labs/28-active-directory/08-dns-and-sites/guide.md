# Reading names
## zones > Zones
The first look into a DNS server is always the same: which zones does it look after? The count in the console and in PowerShell must agree.
? Open **Forward Lookup Zones** in the DNS Manager.
? In PowerShell: `Get-DnsServerZone`. Do not count the reverse zone.
? harbourline.lab and _msdcs.harbourline.lab: **2**.
! Get-DnsServerZone
~ ans 3: One of them ends with in-addr.arpa. That is a reverse zone.
~ ans 1: There is a second one. Its name begins with _msdcs.
## host > Records
The simplest question that DNS can answer. If this works, the server is alive and the zone is readable.
? `nslookup files01`, or `Resolve-DnsName files01`
? It is **10.20.4.17**.
! Resolve-DnsName files01
~ ans 10.20.4.5: That is the DNS server that answered. Look at the second address.
## port > Asking for a service
Now you ask like a laptop that has never seen this network. The name begins with an underscore, so that it never collides with the name of a computer.
? You must say which type you want: `-Type SRV`.
? `Resolve-DnsName _kerberos._tcp.dc._msdcs.harbourline.lab -Type SRV`
? Kerberos runs on port **88**.
! Resolve-DnsName _kerberos._tcp.dc._msdcs.harbourline.lab -Type SRV
~ cmd /^(nslookup|resolve-dnsname) _kerberos\S*harbourline\.lab *$/i: Without the type you ask for an address. Add `-Type SRV`.
~ ans 389: That is LDAP. The question is about Kerberos.
# A ghost
## ghost > Asking for a service
Every client gets this list and tries the servers on it. If one of them is dead, every third attempt waits for an answer that never comes. This is what Owen notices.
? `Resolve-DnsName _ldap._tcp.dc._msdcs.harbourline.lab -Type SRV`
? Compare with `Get-ADDomainController -Filter *`.
? **dc03** is in DNS, but it is no domain controller any more.
! Resolve-DnsName _ldap._tcp.dc._msdcs.harbourline.lab -Type SRV
! Get-ADDomainController -Filter * | Select-Object Name
~ ans dc02: This one lives in Northport. Which name is not in `Get-ADDomainController -Filter *`?
## bury > Records
The three records have the same name and differ only in the target. So choose carefully. If you delete the wrong one, restart Netlogon on that server, and it writes its records again.
? In the DNS Manager: _msdcs.harbourline.lab, then **dc**, then **_tcp**. Right-click the line with dc03, **Delete**.
? In PowerShell, filter by the content of the record, and send the result to `Remove-DnsServerResourceRecord`.
? `Get-DnsServerResourceRecord -ZoneName _msdcs.harbourline.lab -RRType SRV | Where-Object RecordData -match dc03 | Remove-DnsServerResourceRecord -ZoneName _msdcs.harbourline.lab -Force`
! Get-DnsServerResourceRecord -ZoneName _msdcs.harbourline.lab -RRType SRV | Where-Object RecordData -match dc03 | Remove-DnsServerResourceRecord -ZoneName _msdcs.harbourline.lab -Force
~ if nodnsrec(_msdcs.harbourline.lab, _ldap._tcp.dc, SRV, dc01.harbourline.lab): The record of DC01 is gone, too. Press Reset. In real life: `Restart-Service Netlogon` on DC01.
# New names
## crane > Records
Members of the domain register themselves. The computer of the crane runs another system and does not, so you create its record by hand.
? In the DNS Manager: right-click harbourline.lab, **New Host (A or AAAA)...**
? In PowerShell: `Add-DnsServerResourceRecordA`.
? `Add-DnsServerResourceRecordA -Name crane01 -ZoneName harbourline.lab -IPv4Address 10.20.8.60`
! Add-DnsServerResourceRecordA -Name crane01 -ZoneName harbourline.lab -IPv4Address 10.20.8.60
~ if dnsrec(harbourline.lab, crane01) && !dnsrec(harbourline.lab, crane01, A, 10.20.8.60): The name is there with another address. Open the record and correct it: 10.20.8.60.
~ if dnsrec(harbourline.lab, crane01.harbourline.lab): Only the first part of the name is needed. The zone adds the rest.
## wiki > Records
An alias says: ask for the other name instead. If files01 gets a new address one day, the wiki follows by itself.
? In the DNS Manager: right-click harbourline.lab, **New Alias (CNAME)...** The target is the full name.
? In PowerShell the option is called `-HostNameAlias`.
? `Add-DnsServerResourceRecordCName -Name wiki -HostNameAlias files01.harbourline.lab -ZoneName harbourline.lab`
! Add-DnsServerResourceRecordCName -Name wiki -HostNameAlias files01.harbourline.lab -ZoneName harbourline.lab
~ if dnsrec(harbourline.lab, wiki, CNAME, files01): The target must be the full name: files01.harbourline.lab. Delete the alias and make it again.
~ if dnsrec(harbourline.lab, wiki, A): That is a host record. It works until the address changes. The task asks for an alias.
# An open door
## dyn > Dynamic updates
Computers write their own records. The question is whether the server asks who they are. Somebody once changed this setting, perhaps for an old printer.
? In the DNS Manager: right-click the zone, **Properties**, tab General.
? `(Get-DnsServerZone harbourline.lab).DynamicUpdate`
? It is **NonsecureAndSecure**.
! (Get-DnsServerZone harbourline.lab).DynamicUpdate
~ ans secure: Then only members could write. Look again at the zone harbourline.lab, not at _msdcs.
## secure > Dynamic updates
From now on a computer proves with Kerberos who it is, and it can change only its own record. The old printer needs a record made by hand.
? In the console: **Secure only**. In PowerShell: `Set-DnsServerPrimaryZone`.
? `Set-DnsServerPrimaryZone harbourline.lab -DynamicUpdate Secure`
! Set-DnsServerPrimaryZone harbourline.lab -DynamicUpdate Secure
~ if dnsdyn(harbourline.lab, None): Now nobody can register, not even members of the domain. Choose Secure.
# The new office
## nosite > Sites
SQ-01 works in a network that Active Directory does not know. Nobody has told it where 10.20.12.0/24 is, so it cannot tell the laptop which server is near.
? Go to the Remote Desktop window. This time it leads to SQ-01.
? `nltest /dsgetsite`
? The status is 1919, **ERROR_NO_SITENAME**.
! [ws12] nltest /dsgetsite
~ ans northport: It will be. First read what the command says now.
## subnet > Sites
Southquay is too small for its own domain controller. The line to Northport is short and fast, so its computers should use DC02.
? In **Active Directory Sites and Services**: right-click **Subnets**, **New Subnet...**
? In PowerShell: `New-ADReplicationSubnet` with `-Name` and `-Site`.
? `New-ADReplicationSubnet -Name "10.20.12.0/24" -Site Northport`
! New-ADReplicationSubnet -Name "10.20.12.0/24" -Site Northport
~ if adnet(10.20.12.0/24, HQ): Now Southquay uses the server in HQ. Northport is closer. `Set-ADReplicationSubnet "10.20.12.0/24" -Site Northport`
~ cmd /10\.20\.12\.41\/24/: The subnet is written with its first address: 10.20.12.0/24.
## near > Sites
The laptop asks again, and this time the domain knows the way. Nobody had to touch the laptop itself.
? On SQ-01: `nltest /dsgetdc:harbourline.lab`
? Look at the lines DC and Our Site Name.
? It is **DC02**.
! [ws12] nltest /dsgetdc:harbourline.lab
~ ans dc01: Then the subnet is not connected with Northport yet.
