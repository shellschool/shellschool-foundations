# Protect the domain

Put the powerful accounts behind their own walls. Tiers, Protected Users, stricter passwords, Windows LAPS, and a log that sees what matters.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/28-active-directory/17-protect-the-domain) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Few and strong

### 1. `mary.oakley` is an everyday account with mail and web. Take it out of `Domain Admins`

Mary runs the company, but her account does not run the domain. She reads mails and opens attachments all day. If one of them is bad, it must not have the keys to everything.

```
Remove-ADGroupMember "Domain Admins" -Members mary.oakley
```

### 2. Put your administration account `martin.adm` into the group `Protected Users`

From the next sign-in, your administration account cannot be used with NTLM or RC4 any more, and its ticket lives only four hours. Some old tools stop working. Better they than the domain.

```
Add-ADGroupMember "Protected Users" -Members martin.adm
```

### 3. One computer is **trusted for delegation** to any service, although it is no domain controller. Which one?

If you open a folder on such a server, it receives a copy of your TGT, and could go to any other server in your name. The program that needed it is gone, and the setting has stayed.

- The property is TrustedForDelegation.
- `Get-ADComputer -Filter 'TrustedForDelegation -eq $true'` also lists the domain controllers. That is normal.

**Answer:** `files01`

### 4. Switch this off

From now on FILES01 can prove who you are, but it cannot go anywhere in your name. In the console it is the tab Delegation of the computer.

```
Set-ADComputer FILES01 -TrustedForDelegation $false
```

### 5. Administrators need longer passwords. Create the fine-grained password policy `PSO-Admins`: precedence 10, at least **16** characters, for the group `Domain Admins`

Twelve characters for everybody, sixteen for those who can delete the company. Two commands: make the rules, then say for whom.

```
New-ADFineGrainedPasswordPolicy PSO-Admins -Precedence 10 -MinPasswordLength 16 -LockoutThreshold 10
Add-ADFineGrainedPasswordPolicySubject PSO-Admins -Subjects "Domain Admins"
```

## A wall between the tiers

### 6. Create the GPO `Tier Rule` and link it to `Workstations`. It must **deny Domain Admins the local logon** there

A rule on paper is broken on the first stressful day. A rule in a policy is not. From now on a Domain Admin cannot sign in on a laptop, even if he wants to.

- **Add User or Group...**, `Domain Admins`.
- The better rule contains Remote Desktop, too.

### 7. Test it: sign in on WS-12 as `martin.adm`, password `Bollard-Compass-61!`. Windows must refuse

Always test a rule from the side that should be stopped. Your password is right, and Windows still says no.

- The message must say: The sign-in method you're trying to use isn't allowed.

## One password for each computer

### 8. Now LAPS. Allow the computers in `Workstations` to write their own password into the directory

The computers write their password into their own object. Normally they may not do that. This command gives them the right, and only for this one attribute.

```
Set-LapsADComputerSelfPermission -Identity Workstations
```

### 9. Switch LAPS on in the policy `Workstation Baseline`: the backup directory is **Active Directory**

Now the order to all workstations: take care of your administrator password, and put it into Active Directory.

```
Set-GPRegistryValue "Workstation Baseline" -Key "HKLM\Software\Microsoft\Windows\CurrentVersion\Policies\LAPS" -ValueName BackupDirectory -Type DWord -Value 2
```

### 10. Refresh the policies of WS-12, so that it stores its first password

The laptop reads the policy, thinks of a password, sets it for the local Administrator, and stores it. All of that takes a second.

```
Invoke-GPUpdate -Computer WS-12
```

### 11. Read the password of the local administrator of WS-12 from the directory

Fourteen random characters, only for this one laptop, and in 30 days it will be another one. If somebody steals it, he has one laptop, not sixty.

```
Get-LapsADPassword WS-12 -AsPlainText
```

## Eyes open

### 12. The log is blind for changes of objects. In the **Default Domain Controllers Policy**, audit **Directory Service Changes** for Success

At the moment, somebody could change a policy or the permissions of an OU, and the log would say nothing. With this setting it writes who changed which attribute: event 5136.

- Tick **Configure the following audit events** and **Success**, then OK.

### 13. How many days ago was the password of `krbtgt` changed?

The key of this account seals every ticket. If it was stolen last year and never changed, the thief can still write tickets. 95 days are good. In many domains the answer is: ten years.

- `Get-ADUser krbtgt -Properties PasswordLastSet`
- Let PowerShell do the subtraction: `((Get-Date) - (Get-ADUser krbtgt -Properties PasswordLastSet).PasswordLastSet).Days`

**Answer:** `95`
