# DNS and sites in a domain

## What you'll learn
- Why a domain cannot live without DNS
- What SRV records are, and how clients use them
- How to look after records and zones with DNS Manager and PowerShell
- How sites and subnets lead a computer to the nearest domain controller

## Asking for a service
You know the A record: a name leads to an address. A new laptop has another question. It does not know the name of any server. It knows only the domain, and asks: **who offers LDAP for harbourline.lab?**

For this there are **SRV records**. The name of the record is the question:

```
_ldap._tcp.dc._msdcs.harbourline.lab
```

| Part | Means |
|---|---|
| `_ldap` or `_kerberos` | The service |
| `_tcp` | The protocol |
| `dc._msdcs` | Only domain controllers |
| `harbourline.lab` | The domain |

And the answer contains:

| Field | Example | Means |
|---|---|---|
| Priority | 0 | Lower numbers are asked first |
| Weight | 100 | Shares the work between servers of the same priority |
| Port | 389 | Where the service listens |
| Target | `dc01.harbourline.lab` | The server |

```
nslookup -type=srv _ldap._tcp.dc._msdcs.harbourline.lab
Resolve-DnsName _ldap._tcp.dc._msdcs.harbourline.lab -Type SRV
```
The service **Netlogon** on each domain controller writes these records by itself, at every start. If they are missing, restart Netlogon. If a server was not removed properly, its records stay as **ghosts**, and clients lose time with a dead server.

By the way: an attacker inside your network asks the same question. The answer is a list of the most valuable servers. You cannot hide it, so protect the servers.

## Which DNS server?
In most companies the DNS service runs on the domain controllers.

- Clients use **only** these DNS servers. Never add a public one "for safety". It knows nothing about your domain.
- The DNS servers ask a **forwarder** for all other names, for example the provider.

## Zones
A **zone** is a part of the name space that a server looks after.

| Zone | Contains |
|---|---|
| `harbourline.lab` | Computers, aliases, and a part of the SRV records |
| `_msdcs.harbourline.lab` | Records of the domain controllers, for the whole forest |
| `4.20.10.in-addr.arpa` | Reverse zone: from the address to the name (PTR) |

Here the zones are **Active Directory-integrated**: they are stored in the directory and copied with it. So every domain controller with DNS can answer and accept changes.

## Records
| Type | Example |
|---|---|
| A | `files01` is 10.20.4.17 |
| CNAME | `intranet` is another name for `files01.harbourline.lab` |
| PTR | 10.20.4.17 is `files01.harbourline.lab` |
| SRV | see above |
| MX | The mail server |

```
Get-DnsServerResourceRecord -ZoneName harbourline.lab -RRType A
Add-DnsServerResourceRecordA -Name crane01 -ZoneName harbourline.lab -IPv4Address 10.20.8.60
Add-DnsServerResourceRecordCName -Name wiki -HostNameAlias files01.harbourline.lab -ZoneName harbourline.lab
Remove-DnsServerResourceRecord -ZoneName harbourline.lab -Name old-printer -RRType A
```
To delete one SRV record among several with the same name, choose it by its content first:

```
Get-DnsServerResourceRecord -ZoneName _msdcs.harbourline.lab -RRType SRV |
  Where-Object RecordData -match dc03 |
  Remove-DnsServerResourceRecord -ZoneName _msdcs.harbourline.lab
```
On a real server, RecordData shows a class name instead of the text, and you look into `$_.RecordData.DomainName`. With the mouse it is easier: open **DNS Manager**, go down the folders `dc` and `_tcp`, right-click the record, **Delete**.

A Kerberos detail: if people open a share through an alias, Kerberos does not find the server under this name and falls back to NTLM. You see this in the lab about Kerberos.

## Dynamic updates
Members write their own A record into the zone, and refresh it when the address changes. This is called **dynamic update**. The zone has one setting for it:

| Setting | Means |
|---|---|
| None | Only administrators write records |
| Nonsecure and secure | **Anybody** on the network can write and overwrite |
| Secure only | Only members of the domain, and each one only its own record |

With the middle setting, an attacker makes `files01` point to his own laptop. So choose **Secure only**:

```
Set-DnsServerPrimaryZone harbourline.lab -DynamicUpdate Secure
```
Records of computers that no longer exist remain. **Scavenging** removes records whose time stamp is too old. It must be switched on for the zone and for the server.

## Sites
A **site** is a place where all computers have a fast connection to each other, for example one building. You describe a site by its **subnets**.

```
10.20.4.0/24  ->  HQ         ->  DC01
10.20.8.0/24  ->  Northport  ->  DC02
```
How a client uses it:

1. It asks DNS for any domain controller, and contacts it.
2. The server looks at the address of the client and tells it: you are in Northport.
3. The client asks DNS again, for `_ldap._tcp.Northport._sites.dc._msdcs.harbourline.lab`, and takes the server there.

If the address belongs to no subnet, step 2 has no answer. The client keeps the first server, perhaps in another city.

```
nltest /dsgetsite                          # my site
nltest /dsgetdc:harbourline.lab            # my domain controller
New-ADReplicationSubnet -Name "10.20.12.0/24" -Site Northport
```
In the console: **Active Directory Sites and Services**, right-click **Subnets**, **New Subnet...**

Sites also control replication: inside a site at once, between sites by a **site link** with a cost and a plan, 180 minutes at first, 15 minutes at least.

## Walkthrough
1. `Get-DnsServerZone`: 2 forward zones
2. `Resolve-DnsName files01`: 10.20.4.17
3. `Resolve-DnsName _kerberos._tcp.dc._msdcs.harbourline.lab -Type SRV`: 88
4. `Resolve-DnsName _ldap._tcp.dc._msdcs.harbourline.lab -Type SRV`: dc03
5. Delete its record in the zone _msdcs.harbourline.lab
6. `Add-DnsServerResourceRecordA -Name crane01 -ZoneName harbourline.lab -IPv4Address 10.20.8.60`
7. `Add-DnsServerResourceRecordCName -Name wiki -HostNameAlias files01.harbourline.lab -ZoneName harbourline.lab`
8. `(Get-DnsServerZone harbourline.lab).DynamicUpdate`: NonsecureAndSecure
9. `Set-DnsServerPrimaryZone harbourline.lab -DynamicUpdate Secure`
10. SQ-01: `nltest /dsgetsite`: ERROR_NO_SITENAME
11. `New-ADReplicationSubnet -Name "10.20.12.0/24" -Site Northport`
12. SQ-01: `nltest /dsgetdc:harbourline.lab`: DC02

## Further reading
- [RFC 2782, the SRV record](https://www.rfc-editor.org/rfc/rfc2782)
- [Locating domain controllers in Windows](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/manage/dc-locator)
- [Active Directory sites and replication](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/plan/designing-the-site-topology)
