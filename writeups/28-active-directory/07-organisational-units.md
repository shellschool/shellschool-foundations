# Organisational units and delegation

Put the directory in order, protect it from careless hands, and let the help desk reset passwords without making them administrators of everything.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/28-active-directory/07-organisational-units) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Order in the tree

### 1. How many OUs are directly below `Staff`?

Before you change a tree, look at it. Harbourline has one OU per department below Staff.

- Open Harbourline and Staff in the console, and count.
- In PowerShell, `-SearchScope OneLevel` looks only one level down.

**Answer:** `5`

### 2. The company has a lawyer now. Create the OU `Legal` below `Staff`

Does one lawyer need her own OU? Here yes: her laptop and her account will get stricter policies than the rest.

```
New-ADOrganizationalUnit Legal -Path "OU=Staff,OU=Harbourline,DC=harbourline,DC=lab"
```

### 3. Move `Diana Frost` into it

After the move her distinguished name is different. Her logon name, her password, her SID and her groups are the same.

```
Get-ADUser diana.frost | Move-ADObject -TargetPath "OU=Legal,OU=Staff,OU=Harbourline,DC=harbourline,DC=lab"
```

### 4. One computer still lies in the container `Computers`, where no policy reaches it. What is its name?

Somebody joined a laptop without a plan. It works, but none of the company's policies arrive there: no updates plan, no screen lock.

- Click the container **Computers** in the tree, directly below harbourline.lab.
- Its name in commands begins with CN, because it is not an OU: `CN=Computers,DC=harbourline,DC=lab`.

**Answer:** `ws-22`

### 5. Move this computer into the OU `Workstations`

The laptop gets its policies at the next refresh, or after a restart.

```
Get-ADComputer WS-22 | Move-ADObject -TargetPath "OU=Workstations,OU=Harbourline,DC=harbourline,DC=lab"
```

### 6. Try to delete the empty OU `Old Projects` with PowerShell. What does the error message say?

You are a Domain Admin, and still you cannot. This message confuses many people, because it does not name the reason.

- The command is `Remove-ADOrganizationalUnit` with the distinguished name.
- `Remove-ADOrganizationalUnit "OU=Old Projects,OU=Harbourline,DC=harbourline,DC=lab"`, and confirm with Y.

**Answer:** `access is denied`

### 7. Take the protection away, then delete `Old Projects`

Taking the protection away is a second, conscious step. That is all it does, and it has saved many departments.

```
Set-ADOrganizationalUnit "OU=Old Projects,OU=Harbourline,DC=harbourline,DC=lab" -ProtectedFromAccidentalDeletion $false
Remove-ADOrganizationalUnit "OU=Old Projects,OU=Harbourline,DC=harbourline,DC=lab"
```

## One task for the help desk

### 8. Let the group `GG-HelpDesk` **reset passwords** of everybody below `Staff`

Jason's administration account is in the group GG-HelpDesk. You give the right to the group, so the next technician gets it automatically. The right begins at Staff and reaches all departments below.

- Tick **Reset user passwords and force password change at next logon**, then **Next** and **Finish**.

### 9. On WS-12, as Jason: reset the password of `lily.bright`

Jason works on WS-12, not on the domain controller. His PowerShell there has the module ActiveDirectory, because the tools (RSAT) are installed.

```
[ws12] $p = Read-Host "New password" -AsSecureString
[ws12] Set-ADAccountPassword lily.bright -Reset -NewPassword $p
```

### 10. Still as Jason: try the same with `martin.adm`. What does the error message say?

If this worked, Jason could make himself Domain Admin in one minute, and so could everybody who steals his account. Try it. It is allowed here, and it is a good test after every delegation.

- The same command, with another name.
- `Set-ADAccountPassword martin.adm -Reset -NewPassword $p`

**Answer:** `access is denied`

### 11. On DC01: accounts with power are marked. What is the value of `adminCount` of `martin.adm`?

This number has no effect by itself. It is a mark left by the process that protects powerful accounts. It is useful for you: a search for adminCount 1 finds everybody who is or was powerful.

- On DC01, ask for the property with `-Properties adminCount`.
- `Get-ADUser martin.adm -Properties adminCount`

**Answer:** `1`

## A hole in the fence

### 12. Somebody has **Full control** over the OU `Workstations` who should not. Who is it?

Nobody sees this in the normal view. The account belongs to a sales representative. With full control over the OU, she can change every workstation of the company, or whoever has her password can.

- Console: **View**, **Advanced Features**. Then right-click Workstations, **Properties**, tab **Security**.
- PowerShell: `(Get-Acl "AD:\OU=Workstations,OU=Harbourline,DC=harbourline,DC=lab").Access`

**Answer:** `chloe.ward`

### 13. Remove this entry

Remove the entry, not the person. Then find out how it came there: a favour, a mistake, or an attacker who wanted to come back later.

```
dsacls "OU=Workstations,OU=Harbourline,DC=harbourline,DC=lab" /R chloe.ward
```
