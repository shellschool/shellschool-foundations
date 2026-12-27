# Service accounts and gMSA

Programs need accounts, too, and theirs are the ones that nobody looks at. Find a backup account with too much power, and replace it with one whose password changes by itself.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/28-active-directory/13-service-accounts) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Who works here at night?

### 1. Under which account does the service `HarbourBackup` run on FILES01?

This desktop is FILES01. Its services run also when nobody is signed in, each one under some account. The auditor has already told you a name. Check it.

- In the window Services, look at the column **Log On As**.
- `Get-CimInstance Win32_Service | Select-Object Name, StartName`

**Answer:** `svc-backup`

### 2. One service runs under the account of a **person**. Whose?

Somebody installed this program in a hurry and typed his own name and password. If he changes his password, the ships get no manifests.

- Look for a name of the form first.last in the same list.
- The service is ShipSyncSrv.

**Answer:** `jason.cole`

### 3. And which built-in account does the `Spooler` use?

The most powerful account on a computer. It needs no password. Every weakness in a service that runs as this account gives the whole computer away.

- The same list, line Spooler.

**Answer:** `localsystem`

## Too much power

### 4. A backup does not need the whole domain. Take `svc-backup` out of `Domain Admins`

The backup reads files on one server. As a Domain Admin it could also delete the domain. Whoever finds this password, perhaps in an old script, owns the company.

```
Remove-ADGroupMember "Domain Admins" -Members svc-backup
```

### 5. Besides `krbtgt`: how many **user accounts** have a service principal name?

Everybody in the domain can ask for a ticket for these accounts and try to guess the password at home. So this list should be short, and each password on it should be very long.

- Filter for the attribute `ServicePrincipalName`, with a star for: any value.
- `Get-ADUser -Filter 'ServicePrincipalName -like "*"'`

**Answer:** `2`

### 6. Which of these two has the **older** password?

An old password has had a lot of time to leak. And in old times, people chose shorter ones.

- Ask for the property PasswordLastSet of the two.
- `Get-ADUser -Filter 'ServicePrincipalName -like "*"' -Properties PasswordLastSet | Select-Object SamAccountName, PasswordLastSet`

**Answer:** `svc-sql`

## An account without a password

### 7. Prepare the domain for managed accounts: create the KDS root key, so that it counts at once

From this key, every domain controller calculates the same passwords. You need it once in the life of a forest. Normally it counts after 10 hours. In this lab you do not want to wait so long.

```
Add-KdsRootKey -EffectiveTime ((Get-Date).AddHours(-10))
```

### 8. Create the managed account `gmsa-backup`. Only the computer `FILES01` may use it

You name the computer that may fetch the password, not a person. Nobody will ever type it.

```
New-ADServiceAccount gmsa-backup -DNSHostName gmsa-backup.harbourline.lab -PrincipalsAllowedToRetrieveManagedPassword FILES01$
```

### 9. Ask FILES01 whether it may use the account. What does `Test-ADServiceAccount` answer?

A test before you touch the service. It asks whether this very computer can get the password.

- `Test-ADServiceAccount gmsa-backup`
- If it says False with a warning, look at the list of allowed computers.

**Answer:** `true`

### 10. Install the account on FILES01

This step prepares the computer. It checks everything once more and remembers the account.

```
Install-ADServiceAccount gmsa-backup
```

## Move the backup

### 11. Let `HarbourBackup` use `HARBOURLINE\gmsa-backup$`, and restart the service

Now the service gets its new identity. It keeps working under the old one until it starts again. So the restart is a part of the change, and it shows at once whether everything is right.

```
sc.exe config HarbourBackup obj= 'HARBOURLINE\gmsa-backup$' password= ''
Restart-Service HarbourBackup
```

### 12. The old account is not needed any more. Disable `svc-backup`

In real life, wait for one good night of backups first. Then switch the old account off, and delete it after some months.

```
Disable-ADAccount svc-backup
```
