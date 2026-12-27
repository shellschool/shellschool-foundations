# User accounts

A morning at the help desk. Somebody is locked out, somebody starts, somebody leaves, and three interns come in a list.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/28-active-directory/05-users) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Two tickets before coffee

### 1. Somebody is locked out. What is the logon name of this person?

Somebody typed a wrong password too often. The domain now refuses even the right one. The ticket gives no name, but the directory knows it.

- There is a command only for such searches: `Search-ADAccount`.
- It has an option for locked accounts: `-LockedOut`.

**Answer:** `tyler.reed`

### 2. Unlock the account

Unlocking does not change the password. If Tyler still knows it, he can work again at once. Ask him what happened: ten wrong tries by himself are fine, ten by somebody else are not.

```
Unlock-ADAccount tyler.reed
```

## People come

### 3. Create an account for **Nora West** in the OU `Port`: logon name `nora.west`, switched on

Nora starts today at the port. Think of all parts: the names, the right OU, a password, and the switch that turns the account on.

```
$p = Read-Host "New password" -AsSecureString
New-ADUser -Name "Nora West" -SamAccountName nora.west -UserPrincipalName nora.west@harbourline.lab -Path "OU=Port,OU=Staff,OU=Harbourline,DC=harbourline,DC=lab" -AccountPassword $p -Enabled $true
```

### 4. Fill in her department `Port` and her job title `Crane Operator`

These attributes are not only decoration. The address book shows them, and many companies give rights or licences by department.

```
Set-ADUser nora.west -Department Port -Title "Crane Operator"
```

### 5. Grace Miller has forgotten her password. Give her a new one, which she must change at the next sign-in

You set a first password and tell it to Grace on the phone. Because two people know it now, she must choose her own one at the next sign-in. You called her back on her number, of course.

```
$p = Read-Host "New password" -AsSecureString
Set-ADAccountPassword grace.miller -Reset -NewPassword $p
Set-ADUser grace.miller -ChangePasswordAtLogon $true
```

### 6. Play Grace: sign in on WS-12 with your new password, and choose another one

See it from the other side. Windows accepts the first password only for one thing: to choose a new one. It must follow the rules of the domain, and it must not be the same.

- Type a new password twice.
- It needs capital and small letters and a digit, and not her name.

## People go

### 7. The contract of Ruth Palmer ends on **31 December 2026**. Let her account end with it

If you know the last day already, tell the account now. Nobody has to remember it at the end of December, when half of the team is on holiday.

```
Set-ADAccountExpiration ruth.palmer -DateTime "2027-01-01"
```

### 8. Ben Foster has left. Disable his account, and move it into the OU `Disabled`

Two steps. The first one closes the door. The second one keeps the department tidy, and takes away the policies and the delegated helpers of Sales.

```
Disable-ADAccount ben.foster
Get-ADUser ben.foster | Move-ADObject -TargetPath "OU=Disabled,OU=Harbourline,DC=harbourline,DC=lab"
```

## Tidy up

### 9. Besides the built-in Administrator, one enabled user account has not been used for more than 90 days. Which one?

An account that sleeps for months belongs to somebody who has left, or who never came. An attacker who finds its password can work with it for a long time.

- `Search-ADAccount` has the option `-AccountInactive`, together with `-TimeSpan` in days.
- `Search-ADAccount -AccountInactive -TimeSpan 90 -UsersOnly | Select-Object Name, Enabled, LastLogonDate`

**Answer:** `peter.lane`

### 10. Whose password in the OU `Port` **never expires**, although he works here every day?

With this setting, the rule of the domain about old passwords does not count. For people there is hardly ever a good reason. Often somebody clicked it once to end a ticket quickly.

- `Search-ADAccount -PasswordNeverExpires -UsersOnly` lists all of them.
- Two people from Port are in the list. One of them has not been here for months.

**Answer:** `owen.price`

### 11. Take this special right away from him

His password now follows the rule again. If it is older than the maximum age, he must change it at the next sign-in, so tell him before you do it.

```
Set-ADUser owen.price -PasswordNeverExpires $false
```

### 12. Three interns are in `Documents\interns.csv`. Create all three in the OU `Sales`, switched on

Three are quick to click, three hundred are not. The list comes from personnel, and each line becomes one account.

```
$p = Read-Host "New password" -AsSecureString
Import-Csv C:\Users\martin.adm\Documents\interns.csv | ForEach-Object { New-ADUser -Name $_.Name -SamAccountName $_.Sam -Path "OU=Sales,OU=Staff,OU=Harbourline,DC=harbourline,DC=lab" -AccountPassword $p -Enabled $true }
```
