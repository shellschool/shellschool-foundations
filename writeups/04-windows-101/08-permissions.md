# NTFS permissions and shares

Decide who may read, change and share a folder, repair one that nobody can open, and close a hole that would hand over the computer.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/04-windows-101/08-permissions) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Too open

### 1. Open `C:\Data\Payroll\bonus.txt` in the normal window. Should everybody be able to?

The folder Payroll holds the salaries. You are working as Mary, without administrator rights, and she is not in the payroll team. See what happens.

```
[powershell] Get-Content C:\Data\Payroll\bonus.txt
```

### 2. Look at the permissions of `C:\Data\Payroll`. Which right does the group `Users` have?

The answer is in the **ACL**, the list of rights. `icacls` prints one line for each entry: who, some marks in brackets, and at the end the right.

- Type `icacls C:\Data\Payroll`.
- Look at the line BUILTIN\Users. The last brackets hold the right.

**Answer:** `rx`

### 3. The rights come from the folder above. What letter marks an inherited entry?

Nobody gave these rights to Payroll on purpose. The folder took them from `C:\Data`, and that one took them from `C:\`. Such an entry is **inherited**.

- In the output of icacls, each of these lines begins with the same letter in brackets.
- It is the first letter of "inherited".

**Answer:** `i`

## Close it

### 4. Make a group `Payroll`, and put `paige` into it

Rights go to groups, not to people. So first you need a group for everybody who works with salaries. Today it is only Paige. Next year you only change the group.

```
[psadmin] New-LocalGroup Payroll
[psadmin] Add-LocalGroupMember Payroll paige
```

### 5. Cut `C:\Data\Payroll` off from the folder above, and keep the current entries for now

Inherited entries cannot be removed one by one, because they belong to the folder above. So cut the connection. With `d` the current entries are copied and become this folder's own.

```
[psadmin] icacls C:\Data\Payroll /inheritance:d
```

### 6. Let the group `Payroll` change files there, and take the rights of `Users` and `Authenticated Users` away

Now give the new group the right to change files, and remove the two large groups. `(OI)(CI)` makes the right go on to everything below. In PowerShell, the entry must be in quotes.

```
[psadmin] icacls C:\Data\Payroll /grant "Payroll:(OI)(CI)M"
[psadmin] icacls C:\Data\Payroll /remove Users "Authenticated Users"
```

### 7. Test it: try to read `bonus.txt` again in the normal window

Never trust a setting that you have not tested. Mary is not in the group, so now she must get an error.

```
[powershell] Get-Content C:\Data\Payroll\bonus.txt
```

## Riddles

### 8. Owen is in the group `Planning` like Lily, but cannot open `C:\Data\Plans\new-berth.txt`. Which kind of entry stops him?

Lily and Owen are in the same group, and the group may change files. Still, Owen gets "Access is denied". So there must be an entry that is only for him.

- Look at the file: `icacls C:\Data\Plans\new-berth.txt`, in the administrator window.
- The line with owen has a mark that the others do not have.

**Answer:** `deny`

### 9. Nobody can open `C:\Data\Archive`, not even you. Become its owner, then give yourself the right to read

This folder belonged to Martin, who has left. Only he had rights. But an administrator can take over the **ownership**, and an owner may change the rights. So it needs three steps: own, allow, read.

```
[psadmin] takeown /f C:\Data\Archive /r /d y
[psadmin] icacls C:\Data\Archive /grant "mary:(OI)(CI)F" /t
[psadmin] Get-Content C:\Data\Archive\contracts-2019.txt
```

## On the network

### 10. List the shares. What is the hidden share for the whole drive C: called?

A **share** makes a folder visible on the network. Some exist on every Windows without anybody asking for them. Names with a dollar sign at the end do not appear in lists.

- `Get-SmbShare` shows all of them, also the hidden ones.
- Look at the column Path. Which one belongs to `C:\`?

**Answer:** `c$`

### 11. The share `Scans` gives `Everyone` full rights. The folder gives `Users` read. What can Owen really do over the network?

Over the network, a request has to pass two doors: the rights of the share, and the rights of the folder. It gets only what **both** allow.

- The share allows everything. What does the folder allow?
- The stricter one decides.

**Answer:** `read`

### 12. Share `C:\Data\Timetables` as `Timetables`, so that `Users` can read it

Everybody should be able to read the timetables over the network, but not change them. Give exactly this right, to exactly these people.

```
[psadmin] New-SmbShare Timetables C:\Data\Timetables -ReadAccess Users
```

## The hole

### 13. Two scripts in `C:\Tools` run every night as SYSTEM. Everyone may change one of them. Which one?

The scripts in `C:\Tools` run every night as **SYSTEM**. If a normal user can change one of them, that user decides what SYSTEM does tonight. Testers and attackers look for exactly this.

- Look at each file with `icacls C:\Tools\*.cmd`.
- Who should be able to change them? Only administrators and the system. Look for `Everyone`.

**Answer:** `backup.cmd`

### 14. Close this hole

Remove the entry of Everyone. The system and the administrators keep theirs, so the backup still works tonight. Then read the script once more. Is it still the original?

```
[psadmin] icacls C:\Tools\backup.cmd /remove Everyone
```
