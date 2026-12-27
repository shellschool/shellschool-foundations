# Bring a computer into the domain

The laptop WS-30 stands alone. Give it the right DNS server, join it to the domain, sign in with a domain account, and repair it when the domain does not believe it any more.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/28-active-directory/04-join-a-computer) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Can it see the domain?

### 1. On WS-30, `harbourline.lab` cannot be found. Which DNS server does the laptop use?

A computer asks DNS for the domain controllers. If the DNS server is a stranger, it has never heard of harbourline.lab, and the join fails with a message about the domain that sends many people in the wrong direction.

- In the Remote Desktop window, look at the network settings of WS-30.
- `Get-DnsClientServerAddress`, or `ipconfig /all`

**Answer:** `192.0.2.53`

### 2. Set the DNS server of WS-30 to DC01, `10.20.4.5`

In a company, DHCP hands out the right DNS server. This laptop got its address by hand in the workshop, so you correct it by hand.

```
[ws12] Set-DnsClientServerAddress -InterfaceAlias Ethernet -ServerAddresses 10.20.4.5
```

### 3. Check it: which domain controller does WS-30 find now?

Always test before you change something big. If this command finds a domain controller, the join will most likely work.

- `nltest` has the option `/dsgetdc:` followed by the domain.
- `nltest /dsgetdc:harbourline.lab`

**Answer:** `dc01`

## Join

### 4. On DC01: create the computer account `WS-30` in the OU `Workstations`, before the laptop joins

In the container Computers, no policy of an OU reaches a laptop. If the account exists in the right OU before the join, the laptop slips into it.

```
New-ADComputer WS-30 -Path "OU=Workstations,OU=Harbourline,DC=harbourline,DC=lab"
```

### 5. Join WS-30 to the domain `harbourline.lab`

You need a local administrator on the laptop and an account of the domain that may add computers. The domain checks the second one. The password is asked separately, so it does not end up in the history.

```
[ws12] Add-Computer -DomainName harbourline.lab -Credential martin.adm
```

### 6. Restart WS-30

Many parts of Windows read the membership only at the start. During the restart, the laptop signs in at the domain for the first time, with its own account WS-30$.

```
[ws12] Restart-Computer
```

### 7. Sign in on WS-30 as `mary.oakley`, password `Tide-Table-2026!`

Mary Oakley has never worked on this laptop, and nobody has created an account for her here. That is the point of a domain: her name and password are enough on every member.

- Below the button it says: Sign in to HARBOURLINE.

### 8. Which group of the domain is now a member of the local group `Administrators` on WS-30?

The join has changed two local groups. That is how the IT team gets into every computer of the company. It is also how a stolen Domain Admin account opens every computer.

- On WS-30: `Get-LocalGroupMember Administrators`
- One member begins with HARBOURLINE.

**Answer:** `domain admins`

## Who may do that?

### 9. On DC01: how many computers may an ordinary user join? Look at `ms-DS-MachineAccountQuota` of the domain

Microsoft allows every user to add some computers, for convenience. The rule is hidden in an attribute of the domain object itself, so few people know it.

- On DC01, ask for the domain object by its distinguished name, and name the attribute with `-Properties`.
- `Get-ADObject "DC=harbourline,DC=lab" -Properties ms-DS-MachineAccountQuota`

**Answer:** `10`

### 10. Nobody except the IT team should do that. Set the number to 0

With 0, only administrators and people with a delegated right can add computers. An attacker with the password of a clerk can no longer create a computer account.

```
Set-ADDomain harbourline.lab -Replace @{"ms-DS-MachineAccountQuota"="0"}
```

## When the domain does not believe the laptop

### 11. See what a careless click does: in **Users and Computers**, use **Reset Account** on WS-30

A colleague tidies up and clicks Reset Account. The domain now expects a new password from WS-30, but the laptop knows only the old one. A restored snapshot has the same effect.

- Right-click WS-30, then **Reset Account**.

### 12. Sign in on WS-30 as the local administrator `WS-30\mary`, password `shellschool`. What does `Test-ComputerSecureChannel` answer?

Try it: sign out, and sign in as mary.oakley. She cannot get in any more, although her password is right. A local account does not need the domain. This is why every computer needs a local administrator.

- Click **Sign out** in the blue bar. Then sign in with `WS-30\mary` and `shellschool`.
- Type `Test-ComputerSecureChannel`.

**Answer:** `false`

### 13. Repair the secure channel, without joining again

Both sides agree on a new password, and nothing else changes: no restart, no new account, all files and rights stay. The domain wants to know who asks for it, so you need an account of the domain again.

```
[ws12] Test-ComputerSecureChannel -Repair -Credential martin.adm
```
