# How attackers look at a domain

## What you'll learn
- What anybody with one account can see in a directory
- The six weak spots that attackers check first
- Which traces they leave on the domain controller
- How to close each of them

**Permission first.** Looking for weak spots is allowed only in systems that belong to you, or whose owner has agreed in writing. In this lab you are the administrator of an invented company. This lab explains what each attack is, how you see it and how you close it. It does not show attack tools.

## The way through a domain
Break-ins into companies look alike:

| Step | What happens | Example |
|---|---|---|
| 1. A foot in the door | One ordinary account or computer | A false mail, a guessed password |
| 2. Look around | Read the directory | Who is powerful? Where are they signed in? |
| 3. More rights | Use a weak spot | A service account with a weak password |
| 4. Move on | From computer to computer | A stolen hash of a local administrator |
| 5. The whole domain | Domain Admin | All hashes, all computers |
| 6. The aim | Steal, encrypt, blackmail | |

Between step 1 and step 5 there are often only some hours or days. Each step leaves traces, and each one can be stopped.

## Reading is free
Every account of the domain may read almost the whole directory. That is how it was designed. Attackers collect everything and let a program draw the **attack paths**: this person is in that group, which has that right over this computer, where that administrator is signed in.

You cannot forbid the reading. But you can take care that there is nothing interesting to read.

## Six weak spots

### 1. Passwords in plain sight
In descriptions of accounts, in scripts, on file shares. And in SYSVOL: until 2014, Group Policy Preferences could set the password of a local account. It stood in files such as `Groups.xml`, in the field `cpassword`, encrypted with a key that Microsoft itself had published in its documentation. The update MS14-025 stopped new ones, but it did not delete the old files.

- **Find:** `Get-ADUser -Filter 'Description -like "*pw*"'`, and search SYSVOL for `cpassword`.
- **Close:** delete the policy, change the password. Use LAPS for local administrators.

### 2. Weak passwords of people: spraying
**Password spraying** tries one frequent password, such as Autumn2026!, with every account. Each account sees only one failure, so nobody is locked.

- **See:** event **4771** with code `0x18` (or 4776, 4625) for many accounts from **one address** in a short time. Then a **4768** with result `0x0` from the same address: that was a hit.
- **Close:** longer passwords, a list of forbidden words, MFA at all doors to the outside.

### 3. Weak passwords of services: Kerberoasting
Any user may ask for a ticket for any service (SPN). The ticket is encrypted with a key from the password of the service account, and can be attacked at home.

- **See:** event **4769** for several different services in seconds, by one user, often with encryption type `0x17` (RC4).
- **Close:** gMSA, or 25 random characters. Switch off RC4 for the account. Remove SPNs that nobody uses.

### 4. No pre-authentication: AS-REP roasting
The setting **Do not require Kerberos preauthentication** is a relic. With it, the domain controller answers everybody who asks, without a proof. The answer can again be attacked at home. The attacker does not even need an account.

- **See:** event **4768** with Pre-Authentication Type `0`.
- **Find:** `Get-ADUser -Filter 'DoesNotRequirePreAuth -eq $true'`
- **Close:** `Set-ADAccountControl harry.cooper -DoesNotRequirePreAuth $false`

### 5. Rights that are too wide
Full control over an OU, the right to change the members of a group, or nested groups. You found some in the labs before.

- **See:** event **5136** (an object was changed) if this audit is switched on, 4728 and 4732 for groups, 4724 for a password reset.
- **Close:** remove the entry.

### 6. The right to copy the directory: DCSync
Domain controllers copy hashes from each other. The right for it is called **Replicating Directory Changes All** and stands in the permissions of the domain object. Whoever has it can pretend to be a domain controller and ask for the hash of every account, also the one of `krbtgt`.

- **See:** event **4662** with the number `1131f6ad-9c07-11d1-f79f-00c04fc2dcd2`, from an account that is **not** a domain controller.
- **Find:** `dsacls "DC=harbourline,DC=lab"`. Only domain controllers, administrators and the account of Entra Connect should be there.
- **Close:** `dsacls "DC=harbourline,DC=lab" /R account`

With the hash of `krbtgt` an attacker can write his own TGTs, for any name and any time. This is a **golden ticket**. Then you must change the password of krbtgt **twice**, with a pause between.

## Read the traces
```
Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4771} | Select-Object -First 3 | Format-List
Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4768} | Where-Object Message -match '10\.20\.4\.77'
Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4769} | Where-Object Message -match '0x17'
```
Three questions help: Is it the right **time** for this person? Is it the right **computer**? Does she normally do this?

One domain controller sees only its own events. So collect the logs of all of them in one place, a **SIEM**, and keep them there: a clever attacker clears the log of the server (event 1102).

One more trick, for defenders: a **honey account**. It looks attractive, for example an old service with an SPN, and nobody uses it. Whoever asks for a ticket for it is certainly not a colleague.

## Walkthrough
1. `Get-ADUser -Filter 'Description -like "*pw*"' -Properties Description`: port.terminal
2. `Set-ADUser port.terminal -Description "Terminal at gate 2"`, then a new password
3. Search SYSVOL for cpassword: helpdesk-local
4. `Remove-GPO "Local Help Desk 2015"`
5. 4771: 10.20.4.77
6. 4768 from this address: sarah.hill
7. New password for sarah.hill
8. 4769 with 0x17: megan.fisher
9. PasswordLastSet: svc-gantry
10. `Disable-ADAccount svc-gantry`, `setspn -D HTTP/gantry.harbourline.lab svc-gantry`
11. `Get-ADUser -Filter 'DoesNotRequirePreAuth -eq $true'`: harry.cooper
12. `Set-ADAccountControl harry.cooper -DoesNotRequirePreAuth $false`
13. 4662: svc-shipsync
14. `dsacls "DC=harbourline,DC=lab" /R svc-shipsync`

## Further reading
- [ATT&CK: Steal or Forge Kerberos Tickets](https://attack.mitre.org/techniques/T1558/)
- [ATT&CK: DCSync](https://attack.mitre.org/techniques/T1003/006/)
- [MS14-025: passwords in Group Policy Preferences](https://support.microsoft.com/en-us/topic/ms14-025-vulnerability-in-group-policy-preferences-could-allow-elevation-of-privilege-may-13-2014-60734e15-af79-26ca-ea53-8cd617073c30)
- [Detecting and mitigating Active Directory compromises, ASD and partners](https://www.cyber.gov.au/business-government/detecting-responding-to-threats/detecting-and-mitigating-active-directory-compromises)
