# Why a company needs a directory

## What you'll learn
- What a directory service is, and which problem it solves
- The difference between a workgroup and a domain
- What objects, attributes and classes are
- How to look up and change an account with the console and with PowerShell

## Every computer has its own list
Windows keeps **local accounts** in a small database on each computer. For one laptop at home this is enough. Now imagine a company with 60 computers:

| Problem | What happens with local accounts |
|---|---|
| Somebody starts | You create the account on every computer that she may use |
| She changes her password | It changes on one computer. The others keep the old one |
| She leaves | You must find and disable her account everywhere. One is always forgotten |
| A rule changes | You walk from desk to desk |
| Who may open which folder? | Every server decides with its own list |

Computers without a common list form a **workgroup**. The name `WORKGROUP` has no meaning, and there is no boss: all computers are equal. Microsoft recommends it only for a handful of computers.

## One list for everybody
A **directory service** is a central list that others can ask. Think of the reception of a big building: it knows who works here, checks the badge, and tells you the room number. The one that Microsoft made in 1999 for Windows 2000 is called **Active Directory Domain Services**, short **AD** or AD DS.

All people and computers that share one directory form a **domain**. The server that holds the directory is the **domain controller**. At Harbourline the domain is `harbourline.lab`, and the server is `DC01`.

| | Workgroup | Domain |
|---|---|---|
| Accounts are stored | On every computer | On the domain controllers |
| One password for all computers | No | Yes |
| Rules for all computers | No | Yes, with Group Policy |
| A server is needed | No | Yes, better two |
| Good for | Home, up to about ten computers | Companies, schools, offices |

Signing in once and then using all servers without typing the password again is called **single sign-on**.

**The other side:** whoever controls the directory controls every account and every computer. That is why attackers try to reach it, and why the last labs of this module are about protecting it.

## Objects and attributes
Everything in the directory is an **object**. Every object has a **class**, which says what kind of thing it is, and **attributes**, which describe it.

| Class | Example | Some attributes |
|---|---|---|
| `user` | Paige Riley | logon name, title, office, telephone number, time of the last sign-in |
| `computer` | FILES01 | operating system, DNS name |
| `group` | GG-Finance | members |
| `organizationalUnit` | Finance | description |

The **schema** is the rule book: it says which classes exist and which attributes they may have.

Programs ask the directory with a language called **LDAP** (Lightweight Directory Access Protocol), on port 389, or 636 with TLS. An address book, a printer or a VPN gateway can use it. You saw accounts of your own computer with `Get-LocalUser`. For the domain, the commands have `AD` in their names.

## Active Directory Users and Computers
This is the classic console, on every domain controller under **Tools** in the Server Manager, or with `dsa.msc`. People call it **ADUC**.

- On the left is the tree. The folders with a small book are **organizational units** (OUs). You decide how they are named.
- On the right are the objects. A double-click opens **Properties**.
- A right-click shows what you can do with an object, for example **Disable Account** or **Reset Password**.
- A small arrow down on the picture means: this account is disabled.

## Look up with PowerShell
The module ActiveDirectory brings about 150 commands. Three are enough today:

```
Get-ADUser paige.riley
Get-ADUser paige.riley -Properties Title, Office
Get-ADUser -Filter 'Department -eq "Finance"'
(Get-ADComputer -Filter *).Count
```
`Get-ADUser` shows only ten attributes. Everything else must be asked for with `-Properties`. `-Properties *` shows all.

`-Filter` is needed when you do not know the name. `-Filter *` means: all.

## Change once
```
Set-ADUser paige.riley -OfficePhone "+44 1632 960177"
Disable-ADAccount jack.turner
```
The change is made in one place, and it counts everywhere: on every computer of the domain, in the address book, on the file server. A disabled account cannot sign in any more, but all its attributes and files stay. This is the right first step when somebody leaves.

It has a limit: **local accounts are not in the directory**. If someone made an account by hand on a laptop, nobody sees it from here.

## Walkthrough
1. Remote Desktop, `(Get-LocalUser | Where-Object Enabled).Count`: 3
2. There: `(Get-CimInstance Win32_ComputerSystem).Domain`: WORKGROUP
3. ADUC: open harbourline.lab, Harbourline, Staff, Finance
4. 4 people
5. Double-click Paige Riley, tab Organization: Finance Manager
6. `Get-ADUser owen.price -Properties Office`: Northport
7. `(Get-ADComputer -Filter *).Count`: 10
8. `Get-ADObject -Filter 'Name -eq "FILES01"'`: computer
9. `Set-ADUser paige.riley -OfficePhone "+44 1632 960177"`
10. `Disable-ADAccount jack.turner`
11. Remote Desktop, `Get-LocalUser jack`: True
12. There: `Disable-LocalUser jack`

## Further reading
- [Active Directory Domain Services overview](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/get-started/virtual-dc/active-directory-domain-services-overview)
- [Get-ADUser](https://learn.microsoft.com/en-us/powershell/module/activedirectory/get-aduser)
- [RFC 4511, the LDAP protocol](https://www.rfc-editor.org/rfc/rfc4511)
