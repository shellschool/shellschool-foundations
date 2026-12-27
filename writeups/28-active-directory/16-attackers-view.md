# How attackers look at a domain

With one ordinary account you can read almost everything in a directory. See what attackers search for there, which traces they leave in the log, and close each hole yourself.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/28-active-directory/16-attackers-view) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## What everybody can read

### 1. Everybody can read the descriptions of all accounts. Which account has its password there?

Lily could type this command on her laptop, and so could somebody who has stolen her password. The field Description is for hints, and people write what they need: passwords.

- Search the descriptions for words such as pw, pass or password.
- `Get-ADUser -Filter 'Description -like "*pw*"' -Properties Description`

**Answer:** `port.terminal`

### 2. Clean up: remove the password from the description, and give this account a new one

Two steps, and the second one is the important one. The old password must be considered known, for as long as it has stood there.

```
Set-ADUser port.terminal -Description "Terminal at gate 2"
$p = Read-Host "New password" -AsSecureString
Set-ADAccountPassword port.terminal -Reset -NewPassword $p
```

### 3. Everybody can read SYSVOL, too. An old policy file contains the word `cpassword`. For which user name?

This file is eleven years old. Everybody in the domain can read SYSVOL, and the key for this kind of encryption is public. So the password in it is as good as plain text. (Here it is only a placeholder.)

- Search all XML files below `C:\Windows\SYSVOL\sysvol\harbourline.lab\Policies`.
- `Get-ChildItem C:\Windows\SYSVOL\sysvol\harbourline.lab\Policies -Recurse -Filter *.xml | Select-String cpassword`

**Answer:** `helpdesk-local`

### 4. Delete the policy `Local Help Desk 2015`, and its file with it

If you delete the policy, its folder disappears from SYSVOL on all domain controllers. The password itself is still set on the old laptops, so it must be changed there. LAPS does that in the next lab.

```
Remove-GPO "Local Help Desk 2015"
```

## A noisy morning

### 5. Now the log. This morning, wrong passwords were tried for **many** accounts, one per account. From which address?

One failed sign-in means nothing. Twelve accounts, one after the other, three seconds apart, all from the same address: no person does that.

- Look for event 4771 in the Security log, with Event Viewer or PowerShell.
- `Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4771} | Select-Object -First 3 | Format-List`

**Answer:** `10.20.4.77`

### 6. One guess was right. Which account got a ticket (4768) from the same address?

After the failures comes the question that really counts: did it work with anybody? A success from the same address answers it.

- Event 4768 is a ticket for signing in. There are many of them. Filter for the address.
- `Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4768} | Where-Object Message -match '10\.20\.4\.77' | Format-List`

**Answer:** `sarah.hill`

### 7. Give this person a new password

The attacker knows her password. A new one stops the next sign-in. Tickets that he already has work for up to ten hours more, so sign her out everywhere and watch the address.

```
$p = Read-Host "New password" -AsSecureString
Set-ADAccountPassword sarah.hill -Reset -NewPassword $p
```

## Quiet requests

### 8. Twenty minutes later, somebody asked for service tickets with the old encryption **RC4** (`0x17`). Which account was used?

Three tickets for three services within three seconds. Megan works on the dock and has never used a database. All normal tickets this morning have the type 0x12.

- Event 4769, and in the text the encryption type 0x17.
- `Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4769} | Where-Object Message -match '0x17' | Format-List`

**Answer:** `megan.fisher`

### 9. One of the three services has not changed its password for about four years. Which account?

The attacker now has three tickets at home and tries passwords. The older the password, the more likely it is short and made by a human.

- Get all accounts with an SPN, with PasswordLastSet, and sort them.
- `Get-ADUser -Filter 'ServicePrincipalName -like "*"' -Properties PasswordLastSet | Sort-Object PasswordLastSet | Select-Object SamAccountName, PasswordLastSet`

**Answer:** `svc-gantry`

### 10. The program behind it was switched off long ago. Disable the account, and remove its service principal name

Nobody needs it any more, so it is easy: off with it. The two others need new long passwords, or better a managed account, as in lab 13.

```
Disable-ADAccount svc-gantry
setspn -D HTTP/gantry.harbourline.lab svc-gantry
```

### 11. For one person in `Staff`, the domain does not ask for pre-authentication. For whom?

Somebody once set this tick for an old program. For this account, the domain controller sends an encrypted answer to everybody who asks, even to strangers without an account.

- The property is DoesNotRequirePreAuth.
- `Get-ADUser -Filter 'DoesNotRequirePreAuth -eq $true'`

**Answer:** `harry.cooper`

### 12. Switch pre-authentication on again for him

Nothing modern needs this exception. In the console it is a tick on the tab Account.

```
Set-ADAccountControl harry.cooper -DoesNotRequirePreAuth $false
```

## The crown jewels

### 13. Event **4662**: an account asked for all secrets of the domain, as only a domain controller should. Which one?

This is the loudest alarm of the whole module. A service account asked for the replication of all secrets. Domain controllers do this among themselves, a program for ship manifests never does.

- There is only one event 4662 in the log.
- `Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4662} | Format-List`

**Answer:** `svc-shipsync`

### 14. Take this right away from it. It stands in the permissions of the domain itself

Closing the hole is one line. But the hashes are gone. In real life you now change the password of krbtgt twice, then all passwords of administrators and services, and you call for help from outside.

```
dsacls "DC=harbourline,DC=lab"
dsacls "DC=harbourline,DC=lab" /R svc-shipsync
```
