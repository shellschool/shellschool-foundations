# Case file: the night of the 17th

A new account is a Domain Admin, and nobody has made it. Follow the traces back through the night, close every way in, and write the report.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/28-active-directory/18-case-file) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## One name too many

### 1. Which account is a Domain Admin since last night?

Begin with what Jason has seen. Look at the whole list, also through the groups inside, and ask when each account was created.

- `Get-ADGroupMember "Domain Admins" -Recursive`
- You know Administrator and martin.adm. For the other one: `Get-ADUser support.desk -Properties whenCreated`

**Answer:** `support.desk`

### 2. It is not a direct member. Through which group did it get there?

The attacker did not touch Domain Admins itself. This change would have been the first thing that everybody looks at.

- Ask from the other side: in which groups is the account?
- `Get-ADPrincipalGroupMembership support.desk | Select-Object Name`

**Answer:** `gg-serveradmins`

### 3. Event **4720**: which account has created it?

Every event has a Subject: the one who did it. And a target: the one to whom it was done. Do not mix them up.

- `Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4720} | Format-List`
- The Account Name below **Subject**.

**Answer:** `svc-sql`

## Back through the night

### 4. A service account should sign in only from its server. From which **computer** did `svc-sql` sign in that night? Write its name

A database does not create users. So a person was using this account. Find its sign-in (4768) during the night and look at the address.

- `Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4768} | Where-Object Message -match 'svc-sql' | Format-List`
- The address is 10.20.4.118. Ask DNS for the name: `nslookup 10.20.4.118`

**Answer:** `ws-18`

### 5. About ninety minutes earlier, somebody asked for a ticket for `svc-sql` with RC4. Who?

You know this pattern from lab 16: a ticket for a service, with the old encryption, asked for by somebody who does not need it. Between 23:05 and 00:38 the password was guessed, somewhere else.

- Event 4769 with 0x17.
- `Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4769} | Where-Object Message -match '0x17' | Format-List`

**Answer:** `ben.foster`

### 6. And how did he get Ben's password? Before the success at 22:41, how many **other** accounts were tried from this address?

Ben sat on his sofa at 22:41. Somebody tried the same password with one account after the other, and at Ben it worked. This is the beginning of the story.

- Event 4771 is a failed attempt. Count them.
- `(Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4771}).Count`

**Answer:** `11`

## What did he leave behind?

### 7. Which Group Policy object was created last night?

A good name hides best among other good names. The day of creation cannot be hidden so easily.

- Sort all policies by CreationTime.
- `Get-GPO -All | Sort-Object CreationTime -Descending | Select-Object DisplayName, CreationTime`

**Answer:** `windows update helper`

### 8. It has nothing to do with updates. Which kind of **logging** does it switch off?

He linked it to all workstations. From the next refresh on, PowerShell would no longer write down what it runs. That was the preparation for the next night.

- In Group Policy Management: click the policy, tab **Settings**.
- In PowerShell: `Get-GPOReport "Windows Update Helper" -ReportType Html`

**Answer:** `powershell script block logging`

## Act

### 9. Now act. First take away his tools: disable `support.desk`, `svc-sql` and the computer account `WS-18`

Now you know enough. Three commands, one directly after the other, so that he has no time to move. The database stops working for a while. That is the smaller damage.

```
Disable-ADAccount support.desk
Disable-ADAccount svc-sql
Disable-ADAccount WS-18$
```

### 10. Break the chain: `GG-ServerAdmins` must no longer be a member of `Domain Admins`

Server administrators do not need the domain. Without this old shortcut, svc-sql could not have made anybody a Domain Admin.

```
Remove-ADGroupMember "Domain Admins" -Members GG-ServerAdmins
```

### 11. Delete the false policy

Save a copy of the settings for the report first, for example with Get-GPOReport. Then away with it.

```
Remove-GPO "Windows Update Helper"
```

### 12. One more backdoor stands in the permissions of the domain itself. Remove it

Look at event 4662 of 01:52: support.desk asked for the replication of all secrets, a DCSync. The right for it survives every cleaning of groups, and only those who look for it will find it.

```
dsacls "DC=harbourline,DC=lab"
dsacls "DC=harbourline,DC=lab" /R support.desk
```

### 13. New passwords for `ben.foster` and for `krbtgt`

Ben's password is known. The key of krbtgt is known as well, and with it the attacker could write his own tickets for ten years. Today is the first of two changes. Tomorrow everybody else gets a new password, too.

```
$p = Read-Host "New password" -AsSecureString
Set-ADAccountPassword ben.foster -Reset -NewPassword $p
Set-ADAccountPassword krbtgt -Reset -NewPassword $p
```

## The report

### 14. Write the incident report

The specialists arrive at noon. A clear page saves them hours. Open **Incident Report** and fill it in with your findings. Each field tells you if it does not match the evidence.

- The answers: one password tried with many accounts, WS-18, a ticket with RC4 guessed at home, only a member of a group inside Domain Admins, all passwords and krbtgt, a managed service account and no rights over the groups.
