# Users, groups and UAC

Decide who may use this laptop, and how much each of them may do. Somebody has more rights than they should.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/04-windows-101/07-accounts) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Who is here?

### 1. How many accounts on this laptop are switched on?

Windows brings some accounts of its own. Most of them are switched off, and that is good. What counts are the ones that somebody can use to sign in.

- `Get-LocalUser` lists all accounts. Look at the column Enabled.
- Count the lines with True, or let PowerShell do it: `(Get-LocalUser | Where-Object Enabled).Count`.

**Answer:** `4`

### 2. Which of them has not been used for more than a year?

An account that nobody uses is a gift for an attacker: nobody notices when it suddenly signs in. The property LastLogon tells you when it was used last.

- The normal list does not show it. Choose the columns yourself.
- `Get-LocalUser | Select-Object Name, Enabled, LastLogon`

**Answer:** `martin`

### 3. Every account has a **SID**. What are the last four digits of Mary's?

For Windows, a name is only a label. What counts is the **SID**, a long number that never changes and is never used twice. Its last part is the number of the account. The first one that a person creates gets 1000 or 1001.

- The SID is a property of the account.
- `(Get-LocalUser mary).SID`, or `whoami /user`.

**Answer:** `1001`

### 4. One member of `Administrators` has no name, no description, and a password from three days ago. Which one?

Whoever is in the group **Administrators** owns this computer. You should be able to explain every name in there. Attackers like to add an account that looks technical and boring.

- `Get-LocalGroupMember Administrators` shows the members.
- There are three. Compare them with `Get-LocalUser | Select-Object Name, FullName, Description, PasswordLastSet`.

**Answer:** `svcprint`

## Two badges

### 5. Mary is an administrator. Run `whoami /groups` in the **normal** window. What is this group used for there?

Mary's badge, the **token**, exists twice. In the normal window, the group Administrators is on it, but it cannot allow anything. Windows says so in the last column.

- Use the normal PowerShell window, not the one for administrators.
- `whoami /groups`, then look at the line BUILTIN\Administrators.

**Answer:** `deny only`

### 6. Now the administrator window: which privilege there allows her to debug other programs?

The full token has more **privileges**. One of them allows a program to look into every other process, also into the one that holds passwords. Attackers look for it first.

- In the administrator window: `whoami /priv`.
- Look for "Debug programs" in the column Description.

**Answer:** `sedebugprivilege`

## New people, old people

### 7. Lily Bright starts on Monday. Create an account `lily` with her full name

A new account needs a name and a password. Never write the password into the command, because it would stay in the history. `Read-Host -AsSecureString` lets you type it in secret.

```
[psadmin] $p = Read-Host -AsSecureString
[psadmin] New-LocalUser lily -Password $p -FullName "Lily Bright"
```

### 8. Make her an ordinary user: a member of `Users`, not of `Administrators`

`New-LocalUser` puts nobody into a group. Rights come from groups, so without one, Lily can do almost nothing. She does not need more than **Users** for her work.

```
[psadmin] Add-LocalGroupMember Users lily
```

### 9. Martin has left. Lock his account without deleting it

If you delete an account, its SID is gone, and with it the connection to files and logs. Disable it first. After some months, when nobody has missed it, you can delete it.

```
[psadmin] Disable-LocalUser martin
```

### 10. Take `svcprint` out of the administrators, and disable it

Two steps: take away the power, then switch the account off. It may be evidence, so do not delete it. In a company you would now ask who created it. The Security log knows.

```
[psadmin] Remove-LocalGroupMember Administrators svcprint
[psadmin] Disable-LocalUser svcprint
```

### 11. Paige has forgotten her password. Set a new one

An administrator can set a new password without knowing the old one. Before you do that in real life, make sure that it really is Paige who asks. Calling the help desk with a sad story is an old trick.

```
[psadmin] $p = Read-Host -AsSecureString
[psadmin] Set-LocalUser paige -Password $p
```

## Rules

### 12. Passwords may be empty here! Require 12 characters or more

`net accounts` shows the rules of this computer. The minimum length is 0, so even an empty password is allowed. Length is the best protection: every character makes guessing many times harder.

```
[psadmin] net accounts /minpwlen:12
```

### 13. Stop endless guessing: lock an account after 10 wrong passwords, or fewer

The lockout threshold is "Never", so a program can try millions of passwords. With a limit, the account is locked for some minutes. Too low is not good either, because then a joker can lock out everybody.

```
[psadmin] net accounts /lockoutthreshold:10
```
