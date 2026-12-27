# Why a company needs a directory

One laptop keeps its own list of accounts. A company needs one list for everybody. Look at both, and see what happens when somebody leaves.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/28-active-directory/01-why-a-directory) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## A laptop on its own

### 1. Open **Remote Desktop**. How many accounts on WS-30 are switched on?

WS-30 is used by several people. Each of them has a local account that exists only on this laptop, with its own password. This is how a company looks without a directory: sixty laptops, sixty lists.

- Open **Remote Desktop** on the desktop. The blue bar shows which computer you are on.
- You know the command from Windows 101: `Get-LocalUser`. Look at the column Enabled.

**Answer:** `3`

### 2. WS-30 is not in a domain. What does Windows show as its **domain or workgroup** instead?

Windows always shows a name here. If the computer is in no domain, it is the name of the workgroup. This name gives nobody any rights, it only puts computers into the same list in the network view.

- In the Remote Desktop window, click **System** in the blue bar, or ask with PowerShell.
- `(Get-CimInstance Win32_ComputerSystem).Domain`

**Answer:** `workgroup`

## One list for everybody

### 3. Back on DC01: in **Active Directory Users and Computers**, open the folder `Finance` below Harbourline and Staff

This console shows the directory as a tree. The folders were made by the people of Harbourline: below the company there is Staff, and below that one folder for each department.

- Click the folder **Finance** in the tree on the left.
- Its people appear on the right.

### 4. How many people work in `Finance`?

The status line at the bottom counts the objects of a folder. PowerShell can count people by an attribute, even if they are spread over many folders.

- Look at the list on the right side, or at the status line.
- In PowerShell: `(Get-ADUser -Filter 'Department -eq "Finance"').Count`

**Answer:** `4`

### 5. Open the properties of **Paige Riley**. What is her job title?

Paige is an object of the class user. Her title, her office and her manager are attributes. The console spreads them over several tabs.

- Double-click Paige Riley in the list.
- The job title is not on the first tab. Look at **Organization**.

**Answer:** `finance manager`

### 6. Now with PowerShell: in which office does `owen.price` work?

`Get-ADUser` shows ten attributes and keeps quiet about the rest. You must name the others with `-Properties`. This is the most common surprise for beginners.

- Try `Get-ADUser owen.price` first. There is no office in the list.
- Add the attribute: `Get-ADUser owen.price -Properties Office`

**Answer:** `northport`

### 7. The directory knows computers, too. How many computer accounts are there?

A computer that belongs to the domain has an account of its own, with a password that it changes by itself. So the directory is also a list of your computers. That is useful: you cannot protect what you do not know.

- The command for computers is `Get-ADComputer`.
- Get all of them with `-Filter *`, and count them.

**Answer:** `10`

### 8. Every object has a class. What is the **ObjectClass** of `FILES01`?

`Get-ADObject` finds objects of every kind, also those with no command of their own. The class tells you what you have found.

- Search by name: `Get-ADObject -Filter 'Name -eq "FILES01"'`
- Look at the line ObjectClass.

**Answer:** `computer`

## One change, one place

### 9. Paige has a new telephone number, `+44 1632 960177`. Write it into the directory

One change in the directory, and the address book, the telephone system and everybody else see the new number. In a workgroup you would now write a mail to all colleagues.

```
Set-ADUser paige.riley -OfficePhone "+44 1632 960177"
```

### 10. Jack Turner has left the company. Disable his account in the directory

Disabled means: Jack cannot sign in anywhere in the domain any more, from this moment on. His account and his files stay, in case somebody needs them. Deleting comes much later.

```
Disable-ADAccount jack.turner
```

### 11. WS-30 also has a local account `jack`. Is it still enabled? Answer True or False

The two accounts have nothing to do with each other, even if they belong to the same person. The laptop has its own list, and nobody told it that Jack has left.

- Ask WS-30, not DC01: go to the Remote Desktop window.
- `Get-LocalUser jack`

**Answer:** `true`

### 12. The directory cannot help here. Disable the local account `jack` on WS-30 by hand

This is the work that a domain saves you, and the hole that attackers like: a forgotten local account on a laptop that nobody looks at. In lab 4 you bring a laptop into the domain.

```
[ws12] Disable-LocalUser jack
```
