# Groups, scopes and AGDLP

## What you'll learn
- Why rights go to groups
- The two types and the three scopes
- The pattern AGDLP
- Which built-in groups are dangerous, and how to look inside them

## Why groups
Harbourline has 19 people and a handful of shares. If you write names into the permissions, there are soon a hundred entries that nobody understands. With groups, a change of job is one click: out of one group, into another.

## Two types
| Type | For | Has a SID in the token |
|---|---|---|
| **Security** | Rights, and mail | Yes |
| **Distribution** | Only mail lists | No, so it can never give a right |

## Three scopes
The **scope** says who can be inside, and where the group can be used.

| Scope | Members come from | Gives rights in | Typical use |
|---|---|---|---|
| **Global** | Its own domain | Everywhere in the forest, and in trusting domains | Roles: who are the people? |
| **Domain local** | Every trusted domain | Only its own domain | Resources: what may they do? |
| **Universal** | The whole forest | The whole forest | Large companies with several domains |

In a small company with one domain, all three seem to do the same. Keep the pattern anyway. It is what your colleagues expect, and what the next company with two domains needs.

Which group may be inside which?

| Into... | Global | Universal | Domain local |
|---|---|---|---|
| Global | yes | no | no |
| Universal | yes | yes | no |
| Domain local | yes | yes | yes, from the same domain |

## AGDLP
```
A  ->  G  ->  DL  <-  P
Accounts  Global  Domain Local  Permission

sarah.hill -> GG-Audit -> DL-Finance-Read <- Read on \\files01\Finance
```
1. **A**ccounts go into **G**lobal groups. A global group is a role: "the auditors".
2. Global groups go into **D**omain **L**ocal groups. Such a group is a right: "may read Finance".
3. The domain local group gets the **P**ermission on the folder. Only once, and never again.

From then on you never touch the folder any more. The question "who may read Finance?" is answered by one group.

Give names that explain themselves. Here `GG-` stands for global and `DL-` for domain local.

```
New-ADGroup GG-Audit -GroupScope Global -Path "OU=Groups,OU=Harbourline,DC=harbourline,DC=lab"
Add-ADGroupMember GG-Audit -Members sarah.hill, jason.cole
Add-ADGroupMember DL-Finance-Read -Members GG-Audit
```

## The token knows only the past
When you sign in, Windows writes all your groups into your **token**, and the domain writes them into your Kerberos tickets. If somebody adds you to a group at 10 o'clock, your token from 8 o'clock does not know it.

**So: sign out and in again.** For a computer account: restart it. This is the most frequent reason why "it does not work" after a change of a group. `whoami /groups` shows what your token knows.

It works in the other direction, too: a person whom you take out of a group keeps the rights until the session ends.

## Look inside
```
Get-ADGroupMember DL-Finance-Modify               # direct members
Get-ADGroupMember DL-Shipping-Modify -Recursive   # all accounts, through all groups
Get-ADPrincipalGroupMembership sarah.hill         # the other direction, direct groups
```
Without `-Recursive` you see only the first level. Rights can hide on the second or third one.

## Groups with power
| Group | May |
|---|---|
| **Domain Admins** | Everything in the domain, and it is administrator on every member |
| **Enterprise Admins** | Everything in the forest |
| **Schema Admins** | Change the schema. Should be empty |
| **Administrators** (Builtin) | Everything on the domain controllers |
| **Account Operators** | Create and change most accounts and groups |
| **Backup Operators** | Read every file of a domain controller |
| **Server Operators**, **Print Operators** | Sign in on domain controllers and change services or drivers. This is enough to take them over |
| **DnsAdmins** | Configure the DNS service, which runs on domain controllers |

These groups should have very few members, and you should be able to explain each one. A trick of attackers is to put an account not into Domain Admins itself, but into a harmless looking group that is a member of it. Sometimes a colleague did the same years ago, "only for this project".

Every change of a member writes an event on the domain controller: **4728** (global), **4732** (local) or **4756** (universal). For Domain Admins this should wake somebody up.

The SID of these groups ends with the same number in every domain: Domain Admins is always 512, Domain Users 513, Enterprise Admins 519.

## Walkthrough
1. `(Get-ADGroup GG-Finance).GroupScope`: Global
2. `Get-ADGroupMember DL-Finance-Modify`: GG-Finance
3. `(Get-ADGroupMember DL-Shipping-Modify -Recursive).Count`: 10
4. `(Get-ADGroup all-staff).GroupCategory`: Distribution
5. `New-ADGroup GG-Audit -GroupScope Global -Path "OU=Groups,OU=Harbourline,DC=harbourline,DC=lab"`
6. `Add-ADGroupMember GG-Audit -Members sarah.hill, jason.cole`
7. `Add-ADGroupMember DL-Finance-Read -Members GG-Audit`
8. WS-12: `dir \\files01\Finance`: denied
9. Sign out, sign in as sarah.hill
10. `type \\files01\Finance\budget-2027.csv`: 109000
11. DC01: `Get-ADGroupMember "Domain Admins"`: GG-Projects
12. `(Get-ADGroupMember "Domain Admins" -Recursive).Count`: 4
13. `Remove-ADGroupMember "Domain Admins" -Members GG-Projects`

## Further reading
- [Active Directory security groups](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/manage/understand-security-groups)
- [Appendix B: privileged accounts and groups](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/plan/security-best-practices/appendix-b--privileged-accounts-and-groups-in-active-directory)
