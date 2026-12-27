# Names, trees, forests and trusts

Every object has a long, exact name. Domains form trees, trees form forests, and forests can trust each other. Read the names, count the domains, and close a door that nobody needs any more.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/28-active-directory/03-trees-and-forests) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Three names for one domain

### 1. What is the DNS name of the domain?

This name looks like an address on the internet, and technically it is one. Computers use it to ask DNS for the domain controllers.

- One command shows all facts about the domain: `Get-ADDomain`.
- The property is DNSRoot.

**Answer:** `harbourline.lab`

### 2. Old programs use a short name without dots, the **NetBIOS name**. What is it?

You see this name in front of a backslash: `HARBOURLINE\mary.oakley`. It comes from the time before Active Directory and is still everywhere, for example in event logs.

- It is in the same list: `Get-ADDomain`.
- The property is NetBIOSName.

**Answer:** `harbourline`

### 3. How is the domain written as a **distinguished name**?

LDAP does not write dots. Each part of the DNS name becomes a DC, a domain component. You will need this ending in many commands of this module.

- Look for DistinguishedName in the output of `Get-ADDomain`.
- Each part of harbourline.lab gets its own `DC=`, with a comma between them.

**Answer:** `dc=harbourline,dc=lab`

### 4. What is the distinguished name of the OU `Finance`?

Read it from left to right, and you walk from the folder outwards to the domain. It is the other way round than a file path.

- The command for OUs is `Get-ADOrganizationalUnit`, with a filter for the name.
- `(Get-ADOrganizationalUnit -Filter 'Name -eq "Finance"').DistinguishedName`

**Answer:** `ou=finance,ou=staff,ou=harbourline,dc=harbourline,dc=lab`

### 5. The built-in folder `Users` is not an OU. Which two letters stand in front of it in the name of the account `krbtgt`?

Two kinds of folders look nearly the same in the console. Only OUs can have a Group Policy and their own administrators. The built-in ones cannot, and their name tells you.

- Show the distinguished name of the account `krbtgt`.
- `(Get-ADUser krbtgt).DistinguishedName`, then look at the part with Users.

**Answer:** `cn`

## The forest

### 6. How many domains does this forest have?

A forest is not something big. Every company with one domain has a forest. Harbourline has a little more than that.

- `Get-ADForest`
- Look at the property Domains.

**Answer:** `2`

### 7. What is the full name of the child domain?

The child carries the name of its parent, so both belong to one tree. In this training domain people may break things. But remember: it is inside the same forest, so it must be protected as well as the main domain.

- It is in the same list as before.
- It ends with harbourline.lab and has one more part in front.

**Answer:** `training.harbourline.lab`

### 8. What is the **ForestMode**, the functional level of the forest?

The servers here run Windows Server 2025, but the forest still works on the level of 2016. This is allowed, and very common after an upgrade.

- The property is ForestMode.
- `(Get-ADForest).ForestMode`

**Answer:** `windows2016forest`

## Doors to other companies

### 9. With which company outside does Harbourline have a **forest trust**?

Three trusts exist. One belongs to the child domain and was made automatically. Two lead out of the company. Only one of them connects two complete forests.

- `Get-ADTrust -Filter *` lists them all.
- Look for the one with ForestTransitive: True.

**Answer:** `solway-ferries.example`

### 10. What is the **Direction** of the trust with `oldport.example`?

Outbound means: we trust them. So accounts from Oldport are good for our servers. Think of an invitation: we have sent it, and they can come.

- Ask for this one trust: `Get-ADTrust oldport.example`.
- The property is Direction.

**Answer:** `outbound`

### 11. The project with Oldport is over. Remove this trust

Nobody from Oldport has needed our servers since spring. But everyone there, and everyone who breaks in there, still counts as an authenticated user here. This is a side door that nobody guards.

- Click oldport.example, then **Remove**, and confirm with **Yes**.

### 12. Solway stays, but not with open doors: switch its trust to **Selective authentication**

The people of Solway need two or three servers, not all of them. With selective authentication the administrator allows each group on each server. This is more work, and it is worth it.

- Choose **Selective authentication** and press **OK**.
