# Names, trees, forests and trusts

## What you'll learn
- The names of a domain, and how to read a distinguished name
- What a tree, a forest and the global catalog are
- What a functional level is
- How trusts work, in which direction, and why old ones are dangerous

## The names of a domain
| Name | Example | Used for |
|---|---|---|
| DNS name | `harbourline.lab` | Finding the servers. New programs use it |
| NetBIOS name | `HARBOURLINE` | Old and short, up to 15 characters. `HARBOURLINE\paige.riley` |
| Distinguished name | `DC=harbourline,DC=lab` | LDAP and PowerShell |

`Get-ADDomain` shows all three.

Choose the DNS name with care, because it is very hard to change later. Good is a part of a real domain of the company, such as `ad.harbourline.example`. Here it is a pure lab name.

## Distinguished names
Every object has exactly one **distinguished name** (DN). It is the full path, like the path of a file, but written from the inside to the outside:

```
CN=Paige Riley,OU=Finance,OU=Staff,OU=Harbourline,DC=harbourline,DC=lab
```

| Part | Means |
|---|---|
| `CN=` | Common name: the object itself, and the built-in containers |
| `OU=` | Organizational unit |
| `DC=` | Domain component: one part of the DNS name. Here it does not mean domain controller! |

The built-in folders `Users`, `Computers` and `Managed Service Accounts` are **containers**, not OUs. So their DN begins with `CN=`: `CN=Users,DC=harbourline,DC=lab`. This is a frequent mistake in commands.

If somebody is moved to another OU, the DN changes. The **SID** and the **GUID** of an object never change. Rights are bound to the SID.

```
Get-ADOrganizationalUnit -Filter 'Name -eq "Finance"'
Get-ADUser -Filter * -SearchBase "OU=Finance,OU=Staff,OU=Harbourline,DC=harbourline,DC=lab"
```

## Trees and forests
A large company can have several domains:

```
harbourline.lab                    <- first domain, the forest root
    training.harbourline.lab       <- child domain, for the training rooms
```

- A **tree** is a group of domains with connected names: the child carries the name of the parent.
- A **forest** is everything together: one or more trees with a common schema and a common configuration. The forest has the name of its first domain.
- A company with one domain has a forest, too: a forest with one tree with one domain. That is the normal case, and the best one. More domains mean more work and more ways in.

In every forest there is a group that exists only in the root domain: **Enterprise Admins**. Its members are administrators of all domains.

**The forest is the security boundary, not the domain.** An administrator of the child domain can, with some effort, get power over the whole forest. If two parts of a company must be really separate, they need two forests.

The **global catalog** is a short list of all objects of the forest, with their most important attributes. It is on some or all domain controllers, on port 3268. Your sign-in uses it, too, because it knows the universal groups.

## Functional level
The **functional level** says which version all domain controllers have at least. Only then can new functions be used. The names stop at `Windows2016Forest`, and then continue with `Windows2025Forest`. A server with a newer version can work in an older level, as it is here. Raising the level is a click that is hard to take back, so check the versions first.

## Trusts
A **trust** connects two domains, so that accounts of one can be used in the other. No accounts are copied.

| Kind | Between | Transitive |
|---|---|---|
| Parent and child | Domains of one tree, made automatically | Yes |
| Forest | Two forests | Yes, for all domains of the two |
| External | Two single domains | No |

**Transitive** means: the friend of my friend is my friend, too.

The direction is confusing at first. Remember: **trust and access go in opposite directions.**

| Direction, seen from here | Who can be used where |
|---|---|
| Outbound (outgoing): we trust them | Their people can use our servers |
| Inbound (incoming): they trust us | Our people can use their servers |
| BiDirectional (two-way) | Both |

"Can be used" does not mean that they may open everything. But they count as **Authenticated Users**, and this group can read a lot: the directory, SYSVOL, and all careless shares.

```
Get-ADTrust -Filter * | Select-Object Name, Direction, ForestTransitive
nltest /domain_trusts
```

## Keep trusts small
Attackers look for trusts early. A badly protected partner is a comfortable side door. So:

- Remove trusts that nobody needs. Projects end, trusts stay.
- For the others, use **Selective authentication**: then a person from the other forest can only use the servers on which you have allowed it.
- Leave **SID filtering** switched on. It stops the other side from pretending to be in your groups.

You find all this in the console **Active Directory Domains and Trusts**: right-click the domain, **Properties**, tab **Trusts**.

## Walkthrough
1. `(Get-ADDomain).DNSRoot`: harbourline.lab
2. `(Get-ADDomain).NetBIOSName`: HARBOURLINE
3. `(Get-ADDomain).DistinguishedName`: DC=harbourline,DC=lab
4. `Get-ADOrganizationalUnit -Filter 'Name -eq "Finance"'`
5. `(Get-ADUser krbtgt).DistinguishedName`: CN
6. `(Get-ADForest).Domains`: 2
7. training.harbourline.lab
8. `(Get-ADForest).ForestMode`: Windows2016Forest
9. `Get-ADTrust -Filter *`: solway-ferries.example
10. `(Get-ADTrust oldport.example).Direction`: Outbound
11. Domains and Trusts: harbourline.lab, Properties, Trusts, oldport.example, Remove
12. There: solway-ferries.example, Properties, Authentication, Selective authentication

## Further reading
- [How trust relationships work for forests](https://learn.microsoft.com/en-us/entra/identity/domain-services/concepts-forest-trust)
- [Forest and domain functional levels](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/active-directory-functional-levels)
- [Securing domain controllers and forests, Microsoft](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/plan/security-best-practices/best-practices-for-securing-active-directory)
